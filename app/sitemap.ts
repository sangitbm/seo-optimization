import type { MetadataRoute } from "next";
import { getTools } from "@/lib/live-tools";
import { TOOLS_UPDATED } from "@/lib/tools-data";
import { getBlogPosts } from "@/lib/blog";
import { SITE_URL as BASE_URL } from "@/lib/site-url";


// Use dates from each post's frontmatter. File modification times are not
// reliable on Vercel: every deploy checks the repo out fresh, so every post
// would look newly updated on each deploy.
function getBlogPostLastModified(post: { date: string; updated?: string }): Date {
  const date = new Date(post.updated || post.date);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const tools = await getTools();
  const routes: MetadataRoute.Sitemap = [];
  const posts = getBlogPosts("en");
  const newestPost = posts
    .map(getBlogPostLastModified)
    .sort((a, b) => b.getTime() - a.getTime())[0];

  // 1. Homepage
  routes.push({
    url: BASE_URL,
    lastModified: new Date(TOOLS_UPDATED),
    changeFrequency: "weekly",
    priority: 1,
  });

  // 2. Tools
  for (const tool of tools) {
    routes.push({
      url: `${BASE_URL}/${tool.slug}`,
      lastModified: new Date(tool.dateUpdated ?? TOOLS_UPDATED),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  // 3. Blog Index — last modified when its newest post was
  routes.push({
    url: `${BASE_URL}/blog`,
    lastModified: newestPost ?? new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  });

  // 4. Blog Posts — lastModified from frontmatter `updated` (or `date`)
  for (const post of posts) {
    routes.push({
      url: `${BASE_URL}/blog/${post.slug}`,
      lastModified: getBlogPostLastModified(post),
      changeFrequency: "monthly",
      priority: 0.65,
    });
  }

  // 5. Legal & Info Pages
  // Update a page's date when its text changes.
  const infoPages = {
    about: "2026-12-18",
    contact: "2026-12-18",
    privacy: "2026-12-27",
    terms: "2026-09-02",
    changelog: "2026-12-18",
  };
  for (const [page, updated] of Object.entries(infoPages)) {
    routes.push({
      url: `${BASE_URL}/${page}`,
      lastModified: new Date(updated),
      changeFrequency: "yearly",
      priority: 0.3,
    });
  }

  return routes;
}
