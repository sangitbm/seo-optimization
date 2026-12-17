import fs from "fs";
import path from "path";
import matter from "gray-matter";

export interface BlogPostMeta {
  slug: string;
  title: string;
  /** Shorter title for search results and the browser tab (the page heading
   *  stays `title`). Use when `title` is wider than Google shows (~60 chars). */
  seoTitle?: string;
  description: string;
  date: string;
  /** Last substantive edit (YYYY-MM-DD). Falls back to `date` when absent. */
  updated?: string;
  author: string;
  tags?: string[];
  image?: string;
  /** Drafts are kept in the repo but never shown on the public site. */
  draft?: boolean;
}

export interface BlogPost {
  meta: BlogPostMeta;
  content: string;
}

const contentDir = path.join(process.cwd(), "content", "blog");

/** Valid post slugs: lowercase letters, digits and single hyphens. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function asString(value: unknown): string | undefined {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "string") return value;
  return undefined;
}

/** Parse a post file (frontmatter + markdown body). */
export function parsePost(slug: string, raw: string): BlogPost {
  const { data, content } = matter(raw);
  return {
    meta: {
      slug,
      title: asString(data.title) ?? slug,
      seoTitle: asString(data.seoTitle),
      description: asString(data.description) ?? "",
      date: asString(data.date) ?? "",
      updated: asString(data.updated),
      author: asString(data.author) ?? "",
      tags: Array.isArray(data.tags) ? data.tags.map(String) : undefined,
      image: asString(data.image),
      draft: data.draft === true,
    },
    content,
  };
}

/** Turn a post back into file contents. Empty optional fields are left out. */
export function serializePost(meta: BlogPostMeta, content: string): string {
  const front: Record<string, unknown> = { title: meta.title };
  if (meta.seoTitle) front.seoTitle = meta.seoTitle;
  Object.assign(front, {
    description: meta.description,
    date: meta.date,
  });
  if (meta.updated) front.updated = meta.updated;
  front.author = meta.author;
  if (meta.tags && meta.tags.length > 0) front.tags = meta.tags;
  if (meta.image) front.image = meta.image;
  if (meta.draft) front.draft = true;
  const body = content.replace(/^\s+/, "").replace(/\s*$/, "\n");
  return matter.stringify("\n" + body, front);
}

export function getBlogPosts(
  lang: string,
  { includeDrafts = false }: { includeDrafts?: boolean } = {}
): BlogPostMeta[] {
  const dirPath = path.join(contentDir, lang);

  if (!fs.existsSync(dirPath)) {
    return [];
  }

  return fs
    .readdirSync(dirPath)
    .filter((filename) => filename.endsWith(".md"))
    .map((filename) => {
      const raw = fs.readFileSync(path.join(dirPath, filename), "utf-8");
      return parsePost(filename.replace(/\.md$/, ""), raw).meta;
    })
    .filter((meta) => includeDrafts || !meta.draft)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getBlogPost(
  slug: string,
  lang: string,
  { includeDrafts = false }: { includeDrafts?: boolean } = {}
): BlogPost | null {
  if (!SLUG_PATTERN.test(slug)) return null;
  const filePath = path.join(contentDir, lang, `${slug}.md`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const post = parsePost(slug, fs.readFileSync(filePath, "utf-8"));
  if (post.meta.draft && !includeDrafts) return null;
  return post;
}
