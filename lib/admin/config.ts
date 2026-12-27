import "server-only";

/**
 * Admin dashboard configuration, read from environment variables.
 * Set these in Vercel → Project → Settings → Environment Variables.
 *
 *   ADMIN_PASSWORD        Password for /admin (required to log in).
 *   ADMIN_SESSION_SECRET  Optional. Random string used to sign the login
 *                         cookie. Defaults to one derived from the password,
 *                         so changing the password signs everyone out.
 *   GITHUB_TOKEN          Fine-grained token with "Contents: read and write"
 *                         on GITHUB_REPO and GITHUB_DATA_REPO.
 *   GITHUB_REPO           Site repo the dashboard commits to (owner/name).
 *   GITHUB_BRANCH         Branch Vercel deploys from. Default: main.
 *   GITHUB_DATA_REPO      PRIVATE repo for contact messages and subscribers.
 *   GITHUB_DATA_BRANCH    Default: main.
 *   REDIS_URL             Database for the Traffic page. Added by Vercel → Storage
 *                         → Redis. Upstash works too, with KV_REST_API_URL and
 *                         KV_REST_API_TOKEN.
 *   TRAFFIC_TIME_ZONE     Optional. When a day starts. Default: Asia/Kathmandu.
 *   GITHUB_API_URL        Optional, for GitHub Enterprise. Default: https://api.github.com
 *
 * Without GITHUB_TOKEN in local development (`npm run dev`), the dashboard
 * edits files on disk instead, and keeps messages in .data/ (git-ignored).
 */

const REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

export interface GitHubTarget {
  owner: string;
  repo: string;
  branch: string;
  fullName: string;
}

function parseRepo(fullName: string, branch: string): GitHubTarget | null {
  if (!REPO_PATTERN.test(fullName)) return null;
  const [owner, repo] = fullName.split("/");
  return { owner, repo, branch: branch || "main", fullName };
}

export const isProduction = process.env.NODE_ENV === "production";

export function getAdminPassword(): string {
  return env("ADMIN_PASSWORD");
}

export function getSessionSecretSetting(): string {
  return env("ADMIN_SESSION_SECRET");
}

export function getGitHubToken(): string {
  return env("GITHUB_TOKEN");
}

export function getSiteRepo(): GitHubTarget | null {
  return parseRepo(env("GITHUB_REPO") || "sangitbm/seo-optimization", env("GITHUB_BRANCH"));
}

export function getDataRepo(): GitHubTarget | null {
  const name = env("GITHUB_DATA_REPO");
  return name ? parseRepo(name, env("GITHUB_DATA_BRANCH")) : null;
}

export type StoreMode = "github" | "local" | "unconfigured";

/** Where site content (posts, tools, settings) is saved. */
export function getContentStoreMode(): StoreMode {
  if (getGitHubToken() && getSiteRepo()) return "github";
  return isProduction ? "unconfigured" : "local";
}

/** Where private data (messages, subscribers) is saved. */
export function getDataStoreMode(): StoreMode {
  const site = getSiteRepo();
  const data = getDataRepo();
  // Never write messages or emails into the (public) site repo
  if (data && site && data.fullName.toLowerCase() === site.fullName.toLowerCase()) {
    return "unconfigured";
  }
  if (getGitHubToken() && data) return "github";
  return isProduction ? "unconfigured" : "local";
}

export interface SetupStatus {
  passwordSet: boolean;
  sessionSecretSet: boolean;
  contentStore: StoreMode;
  dataStore: StoreMode;
  siteRepo: string | null;
  dataRepo: string | null;
  dataRepoIsSiteRepo: boolean;
}

export function getSetupStatus(): SetupStatus {
  const site = getSiteRepo();
  const data = getDataRepo();
  return {
    passwordSet: getAdminPassword().length > 0,
    sessionSecretSet: getSessionSecretSetting().length > 0,
    contentStore: getContentStoreMode(),
    dataStore: getDataStoreMode(),
    siteRepo: site ? `${site.fullName}@${site.branch}` : null,
    dataRepo: data ? `${data.fullName}@${data.branch}` : null,
    dataRepoIsSiteRepo:
      !!site && !!data && site.fullName.toLowerCase() === data.fullName.toLowerCase(),
  };
}
