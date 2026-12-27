import "server-only";
import { getContentStore, updateJsonFile } from "./store";
import {
  type BlogPost,
  type BlogPostMeta,
  SLUG_PATTERN,
  parsePost,
  serializePost,
} from "@/lib/blog";
import { type HeroConfig, normalizeHero } from "@/lib/hero";
import { type SiteSettings, normalizeSettings } from "@/lib/site-settings";
import {
  type ManagedTool,
  type ToolOverrides,
  applyToolOverrides,
  baseTools,
} from "@/lib/tools-data";

/**
 * Site content as the dashboard sees it. Reads go to the content store
 * (GitHub in production), so a change shows up in the dashboard right after
 * saving, before the redeploy has finished.
 */

const POSTS_DIR = "content/blog/en";
const SETTINGS_PATH = "content/settings.json";
const TOOLS_PATH = "content/tools.json";
const HERO_PATH = "content/hero.json";

function postPath(slug: string): string {
  if (!SLUG_PATTERN.test(slug)) throw new Error("Invalid slug");
  return `${POSTS_DIR}/${slug}.md`;
}

/* ------------------------------------------------------------------- Posts */

export interface AdminPost extends BlogPost {
  version: string;
}

export async function listPosts(): Promise<BlogPostMeta[]> {
  const store = getContentStore();
  const files = (await store.list(POSTS_DIR)).filter((f) => f.endsWith(".md"));
  const posts = await Promise.all(
    files.map(async (file) => {
      const slug = file.replace(/\.md$/, "");
      if (!SLUG_PATTERN.test(slug)) return null;
      const stored = await store.read(`${POSTS_DIR}/${file}`);
      return stored ? parsePost(slug, stored.content).meta : null;
    })
  );
  return posts
    .filter((p): p is BlogPostMeta => p !== null)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

export async function getPost(slug: string): Promise<AdminPost | null> {
  if (!SLUG_PATTERN.test(slug)) return null;
  const stored = await getContentStore().read(postPath(slug));
  if (!stored) return null;
  return { ...parsePost(slug, stored.content), version: stored.version };
}

export async function postExists(slug: string): Promise<boolean> {
  return (await getContentStore().read(postPath(slug))) !== null;
}

export async function writePost(
  meta: BlogPostMeta,
  content: string,
  { version, message }: { version?: string; message: string }
): Promise<string> {
  return getContentStore().write(postPath(meta.slug), serializePost(meta, content), message, version);
}

export async function removePost(slug: string, message: string): Promise<void> {
  await getContentStore().remove(postPath(slug), message);
}

/* ---------------------------------------------------------------- Settings */

export async function getSettings(): Promise<{ settings: SiteSettings; version?: string }> {
  const stored = await getContentStore().read(SETTINGS_PATH);
  if (!stored) return { settings: normalizeSettings({}) };
  return { settings: normalizeSettings(JSON.parse(stored.content)), version: stored.version };
}

export async function writeSettings(settings: SiteSettings, version: string | undefined): Promise<string> {
  return getContentStore().write(
    SETTINGS_PATH,
    JSON.stringify(settings, null, 2) + "\n",
    "admin: update site settings",
    version
  );
}

/* --------------------------------------------------------- Homepage images */

export async function getHero(): Promise<{ hero: HeroConfig; version?: string }> {
  const stored = await getContentStore().read(HERO_PATH);
  if (!stored) return { hero: normalizeHero({}) };
  return { hero: normalizeHero(JSON.parse(stored.content)), version: stored.version };
}

export async function writeHero(hero: HeroConfig, version: string | undefined): Promise<string> {
  return getContentStore().write(
    HERO_PATH,
    JSON.stringify(hero, null, 2) + "\n",
    "admin: update homepage images",
    version
  );
}

/** Saves an uploaded picture under a new name and returns its address on the site. */
export async function writeHeroImage(bytes: Uint8Array, extension: "webp" | "png" | "jpg"): Promise<string> {
  const address = `/images/hero/${crypto.randomUUID()}.${extension}`;
  await getContentStore().write(`public${address}`, bytes, "admin: add homepage image", "");
  return address;
}

/* ------------------------------------------------------------------- Tools */

export async function getManagedTools(): Promise<{ tools: ManagedTool[]; overrides: ToolOverrides }> {
  const stored = await getContentStore().read(TOOLS_PATH);
  const overrides = stored ? (JSON.parse(stored.content) as ToolOverrides) : {};
  return { tools: applyToolOverrides(overrides), overrides };
}

/** Save overrides, keeping only fields that differ from the built-in tool. */
export async function writeToolOverrides(edited: Record<string, Required<Omit<ManagedToolEdit, "slug">>>) {
  const overrides: ToolOverrides = {};
  for (const base of baseTools) {
    const e = edited[base.slug];
    if (!e) continue;
    const o: ToolOverrides[string] = {};
    if (e.hidden) o.hidden = true;
    if (e.name.trim() && e.name.trim() !== base.name) o.name = e.name.trim();
    if (e.shortDescription.trim() && e.shortDescription.trim() !== base.shortDescription)
      o.shortDescription = e.shortDescription.trim();
    if (e.description.trim() && e.description.trim() !== base.description)
      o.description = e.description.trim();
    if (e.popular !== base.popular) o.popular = e.popular;
    const kw = e.keywords.map((k) => k.trim()).filter(Boolean);
    if (kw.length > 0 && kw.join("|") !== base.keywords.join("|")) o.keywords = kw;
    if (Object.keys(o).length > 0) overrides[base.slug] = o;
  }
  await updateJsonFile<ToolOverrides>(
    getContentStore(),
    TOOLS_PATH,
    {},
    () => overrides,
    "admin: update tools"
  );
  return overrides;
}

export interface ManagedToolEdit {
  slug: string;
  hidden: boolean;
  name: string;
  shortDescription: string;
  description: string;
  keywords: string[];
  popular: boolean;
}
