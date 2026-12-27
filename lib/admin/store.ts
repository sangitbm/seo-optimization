import "server-only";
import fs from "fs/promises";
import path from "path";
import {
  type GitHubTarget,
  getContentStoreMode,
  getDataRepo,
  getDataStoreMode,
  getGitHubToken,
  getSiteRepo,
} from "./config";

/**
 * A place the dashboard reads and writes text files:
 *  - GitHubStore commits through the GitHub REST API (production)
 *  - LocalStore edits files on disk (local development without a token)
 * `version` is the GitHub blob SHA (or file mtime locally). Passing it back
 * to write() makes the write fail if someone else changed the file since.
 */
export interface StoredFile {
  content: string;
  version: string;
}

export interface Store {
  kind: "github" | "local";
  /** Human-readable target, e.g. "sangitbm/seo-optimization@main". */
  label: string;
  read(filePath: string): Promise<StoredFile | null>;
  /** File names (not paths) directly inside a folder. Empty if it doesn't exist. */
  list(dirPath: string): Promise<string[]>;
  /**
   * version: undefined = create or overwrite; "" = create only (fails if the
   * file exists); any other string = the file must still have that version.
   */
  /** Returns the file's new version. */
  write(filePath: string, content: string | Uint8Array, message: string, version?: string): Promise<string>;
  remove(filePath: string, message: string): Promise<void>;
}

export class StoreError extends Error {
  constructor(
    message: string,
    public readonly code: "conflict" | "not_configured" | "not_found" | "auth" | "failed"
  ) {
    super(message);
  }
}

/** Reject absolute paths, "..", and anything outside a small character set. */
function assertSafePath(p: string): string {
  const normalized = path.posix.normalize(p).replace(/^\/+/, "");
  if (
    !normalized ||
    normalized.startsWith("..") ||
    normalized.includes("/../") ||
    !/^[A-Za-z0-9._\-/]+$/.test(normalized)
  ) {
    throw new StoreError(`Invalid path: ${p}`, "failed");
  }
  return normalized;
}

/* ------------------------------------------------------------------ GitHub */

/** GITHUB_API_URL is optional (GitHub Enterprise); defaults to github.com. */
const GITHUB_API = (process.env.GITHUB_API_URL || "https://api.github.com").replace(/\/+$/, "");

class GitHubStore implements Store {
  kind = "github" as const;
  label: string;

  constructor(
    private target: GitHubTarget,
    private token: string
  ) {
    this.label = `${target.fullName}@${target.branch}`;
  }

  private url(filePath: string): string {
    const encoded = filePath.split("/").map(encodeURIComponent).join("/");
    return `${GITHUB_API}/repos/${this.target.owner}/${this.target.repo}/contents/${encoded}`;
  }

  private async request(url: string, init: RequestInit = {}): Promise<Response> {
    const res = await fetch(url, {
      ...init,
      cache: "no-store",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${this.token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "seo-utilities-admin",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
      },
    });
    if (res.status === 401 || res.status === 403) {
      const body = await res.text().catch(() => "");
      if (res.status === 403 && /rate limit/i.test(body)) {
        throw new StoreError("GitHub rate limit reached. Try again in a few minutes.", "failed");
      }
      throw new StoreError(
        `GitHub refused access to ${this.target.fullName}. Check that GITHUB_TOKEN is valid and has "Contents: read and write" on this repository.`,
        "auth"
      );
    }
    return res;
  }

  private async getEntry(p: string): Promise<{ sha: string; content?: string; encoding?: string } | null> {
    const res = await this.request(`${this.url(p)}?ref=${encodeURIComponent(this.target.branch)}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new StoreError(`GitHub read failed (${res.status}) for ${p}`, "failed");
    const data = (await res.json()) as { sha?: string; content?: string; encoding?: string; type?: string };
    if (Array.isArray(data) || data.type !== "file" || !data.sha) return null;
    return { sha: data.sha, content: data.content, encoding: data.encoding };
  }

  async read(filePath: string): Promise<StoredFile | null> {
    const p = assertSafePath(filePath);
    const entry = await this.getEntry(p);
    if (!entry) return null;
    // Files over 1 MB come back without inline content; fetch them raw.
    if (entry.encoding === "base64" && entry.content !== undefined) {
      return { content: Buffer.from(entry.content, "base64").toString("utf-8"), version: entry.sha };
    }
    const raw = await this.request(`${this.url(p)}?ref=${encodeURIComponent(this.target.branch)}`, {
      headers: { Accept: "application/vnd.github.raw+json" },
    });
    if (!raw.ok) throw new StoreError(`GitHub read failed (${raw.status}) for ${p}`, "failed");
    return { content: await raw.text(), version: entry.sha };
  }

  async list(dirPath: string): Promise<string[]> {
    const p = assertSafePath(dirPath);
    const res = await this.request(`${this.url(p)}?ref=${encodeURIComponent(this.target.branch)}`);
    if (res.status === 404) return [];
    if (!res.ok) throw new StoreError(`GitHub list failed (${res.status}) for ${p}`, "failed");
    const data = (await res.json()) as Array<{ name: string; type: string }> | object;
    if (!Array.isArray(data)) return [];
    return data.filter((e) => e.type === "file").map((e) => e.name);
  }

  async write(filePath: string, content: string | Uint8Array, message: string, version?: string): Promise<string> {
    const p = assertSafePath(filePath);
    // With a version, GitHub rejects the write if the file has changed since
    // (409). With "" no sha is sent, so GitHub rejects it if the file already
    // exists (422). Without one, overwrite whatever is there now.
    const sha = version !== undefined ? version : (await this.getEntry(p))?.sha;
    const res = await this.request(this.url(p), {
      method: "PUT",
      body: JSON.stringify({
        message,
        content: (typeof content === "string" ? Buffer.from(content, "utf-8") : Buffer.from(content)).toString("base64"),
        branch: this.target.branch,
        ...(sha ? { sha } : {}),
      }),
    });
    if (res.status === 409 || res.status === 422) {
      throw new StoreError("This file changed since you opened it. Reload and try again.", "conflict");
    }
    if (!res.ok) throw new StoreError(`GitHub save failed (${res.status}) for ${p}`, "failed");
    const data = (await res.json()) as { content?: { sha?: string } };
    return data.content?.sha ?? "";
  }

  async remove(filePath: string, message: string): Promise<void> {
    const p = assertSafePath(filePath);
    const sha = (await this.getEntry(p))?.sha;
    if (!sha) return;
    const res = await this.request(this.url(p), {
      method: "DELETE",
      body: JSON.stringify({ message, sha, branch: this.target.branch }),
    });
    if (res.status === 409 || res.status === 422) {
      throw new StoreError("This file changed while deleting. Reload and try again.", "conflict");
    }
    if (!res.ok && res.status !== 404) {
      throw new StoreError(`GitHub delete failed (${res.status}) for ${p}`, "failed");
    }
  }
}

/* ------------------------------------------------------------------- Local */

class LocalStore implements Store {
  kind = "local" as const;
  label: string;

  constructor(private root: string) {
    this.label = `local files (${path.relative(process.cwd(), root) || "."})`;
  }

  private resolve(filePath: string): string {
    const full = path.resolve(this.root, assertSafePath(filePath));
    if (full !== this.root && !full.startsWith(this.root + path.sep)) {
      throw new StoreError(`Invalid path: ${filePath}`, "failed");
    }
    return full;
  }

  async read(filePath: string): Promise<StoredFile | null> {
    const full = this.resolve(filePath);
    try {
      const [content, stat] = await Promise.all([fs.readFile(full, "utf-8"), fs.stat(full)]);
      return { content, version: String(stat.mtimeMs) };
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw e;
    }
  }

  async list(dirPath: string): Promise<string[]> {
    try {
      const entries = await fs.readdir(this.resolve(dirPath), { withFileTypes: true });
      return entries.filter((e) => e.isFile()).map((e) => e.name);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw e;
    }
  }

  async write(filePath: string, content: string | Uint8Array, _message: string, version?: string): Promise<string> {
    const full = this.resolve(filePath);
    if (version !== undefined) {
      const current = await this.read(filePath);
      if ((current && current.version !== version) || (!current && version !== "")) {
        throw new StoreError("This file changed since you opened it. Reload and try again.", "conflict");
      }
    }
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, content);
    return String((await fs.stat(full)).mtimeMs);
  }

  async remove(filePath: string): Promise<void> {
    await fs.rm(this.resolve(filePath), { force: true });
  }
}

/* ----------------------------------------------------------------- Factory */

/** Store for site content: blog posts, content/tools.json, content/settings.json. */
export function getContentStore(): Store {
  const mode = getContentStoreMode();
  if (mode === "github") return new GitHubStore(getSiteRepo()!, getGitHubToken());
  if (mode === "local") return new LocalStore(process.cwd());
  throw new StoreError(
    "Saving is not set up yet: add GITHUB_TOKEN in your Vercel environment variables.",
    "not_configured"
  );
}

/** Store for private data: contact messages and newsletter subscribers. */
export function getDataStore(): Store {
  const mode = getDataStoreMode();
  if (mode === "github") return new GitHubStore(getDataRepo()!, getGitHubToken());
  if (mode === "local") return new LocalStore(path.join(process.cwd(), ".data"));
  throw new StoreError(
    "Messages and subscribers are not set up yet: add GITHUB_TOKEN and GITHUB_DATA_REPO in your Vercel environment variables.",
    "not_configured"
  );
}

/**
 * Read a JSON file, change it, and write it back. Retries if another write
 * landed in between (for example two visitors subscribing at once).
 */
export async function updateJsonFile<T>(
  store: Store,
  filePath: string,
  fallback: T,
  update: (current: T) => T,
  message: string,
  attempts = 4
): Promise<T> {
  for (let i = 0; i < attempts; i++) {
    const file = await store.read(filePath);
    let current = fallback;
    if (file) {
      try {
        current = JSON.parse(file.content) as T;
      } catch {
        throw new StoreError(`${filePath} is not valid JSON.`, "failed");
      }
    }
    const next = update(current);
    const serialized = JSON.stringify(next, null, 2) + "\n";
    // Nothing changed (e.g. an email that is already subscribed): no commit
    if (file && file.content === serialized) return next;
    try {
      // "" = create only, so two writers creating the file at once can't
      // overwrite each other; the loser retries with the new contents.
      await store.write(filePath, serialized, message, file?.version ?? "");
      return next;
    } catch (e) {
      if (e instanceof StoreError && e.code === "conflict" && i < attempts - 1) {
        await new Promise((r) => setTimeout(r, 150 * (i + 1) + Math.random() * 200));
        continue;
      }
      throw e;
    }
  }
  throw new StoreError("Could not save after several attempts. Try again.", "conflict");
}
