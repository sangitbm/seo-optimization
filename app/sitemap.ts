import type { MetadataRoute } from "next";
import { tools } from "@/lib/tools-data";
import { getBlogPosts } from "@/lib/blog";
import { SITE_URL as BASE_URL } from "@/lib/site-url";


// Use dates from each post's frontmatter. File modification times are not
// reliable on Vercel: every deploy checks the repo out fresh, so every post
// would look newly updated on each deploy.
function getBlogPostLastModified(post: { date: string; updated?: string }): Date {
  const date = new Date(post.updated || post.date);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: MetadataRoute.Sitemap = [];

  // 1. Homepage
  routes.push({
    url: BASE_URL,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 1,
  });

  // 2. Tools
  for (const tool of tools) {
    routes.push({
      url: `${BASE_URL}/${tool.slug}`,
      lastModified: new Date(tool.dateAdded),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  // 3. Blog Index — last modified when its newest post was
  const posts = getBlogPosts("en");
  const newestPost = posts
    .map(getBlogPostLastModified)
    .sort((a, b) => b.getTime() - a.getTime())[0];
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
  const infoPages = ["about", "contact", "privacy", "terms", "changelog"];
  for (const page of infoPages) {
    routes.push({
      url: `${BASE_URL}/${page}`,
      lastModified: new Date("2026-08-09"),
      changeFrequency: "yearly",
      priority: 0.3,
    });
  }

  return routes;
}
