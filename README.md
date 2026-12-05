# SEO Utilities

Free, browser-based SEO tools for developers and marketers. No sign-up needed.
Live at **[seoopti.vercel.app](https://seoopti.vercel.app)**.

All tools run entirely in the browser; no user input is sent to a server.

## Tools

| Category        | Tools |
| --------------- | ----- |
| Meta Tags       | Meta Tag Generator, Meta Tag Preview, SERP Simulator |
| Structured Data | Schema Markup Generator |
| Technical SEO   | Sitemap Generator, Robots.txt Generator, Canonical URL Generator, Hreflang Generator, Redirect Generator |
| Social Media    | Open Graph Image Generator, Twitter Card Generator, Link in Bio Generator |
| Content         | Keyword Density Checker, Word & Character Counter, Slug Generator |
| Utilities       | QR Code Generator, UTM Link Builder, JSON Formatter |

The tool list lives in [`lib/tools-data.ts`](lib/tools-data.ts). The homepage,
tool grid, search and sitemap are all generated from it.

## Admin dashboard

A password-protected dashboard at `/admin` manages blog posts, tools, site
settings, contact messages and newsletter subscribers. It saves through the
GitHub API (no database), and Vercel redeploys on each change. Messages and
subscribers go to a separate private repo.

Setup and details: **[docs/ADMIN.md](docs/ADMIN.md)**.

## Moving to your own domain

The site's address lives in one setting. To switch domains:

1. Add the domain in Vercel → Project → Settings → Domains and make it the
   primary domain, so the old address redirects to it.
2. Set `NEXT_PUBLIC_SITE_URL` (for example `https://seoopti.com.np`) in
   Vercel → Settings → Environment Variables, then redeploy.

Canonical tags, the sitemap, robots.txt, structured data, share links and
the dashboard previews all follow that setting (see `lib/site-url.ts`).
Without it, the site uses `https://seoopti.vercel.app`.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router, Turbopack) and React 19
- TypeScript, Tailwind CSS 4, shadcn/ui components on Base UI
- Markdown blog posts rendered with `react-markdown` + `remark-gfm`
- Deployed on Vercel

> Next.js 16 differs from older versions in places. See [`AGENTS.md`](AGENTS.md)
> and the docs in `node_modules/next/dist/docs/` before changing framework code.

## Getting started

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build   # production build
```

## Project structure

```
app/
  layout.tsx          Root layout: <html>/<body>, theme, consent defaults, site JSON-LD
  (site)/             All regular pages (route group; adds header, footer, analytics)
    layout.tsx
    page.tsx          Homepage
    <tool-slug>/      One folder per tool
    blog/             Blog index and posts
    about/ contact/ privacy/ terms/
  bio/                Standalone "link in bio" pages (no header/footer, noindex)
  admin/              Admin dashboard (see docs/ADMIN.md)
  api/                Contact form and newsletter endpoints
  sitemap.ts          sitemap.xml (tools, blog posts, info pages)
  robots.ts           robots.txt
components/
  tools/              One component per tool
  ui/                 shadcn/ui primitives
content/blog/en/      Blog posts (Markdown with frontmatter)
content/settings.json Site settings (edited from /admin)
content/tools.json    Tool overrides (edited from /admin)
lib/
  metadata.ts         createMetadata(): title, canonical, Open Graph, Twitter
  structured-data.ts  JSON-LD helpers
  tools-data.ts       Tool registry
public/
  og-image.png        Default social share image (1200×630)
  logo.png            Logo used in structured data (512×512)
```

## Adding a tool

1. Add an entry to `baseTools` in `lib/tools-data.ts`.
2. Create the component in `components/tools/`.
3. Add `app/(site)/<slug>/page.tsx` that exports `generateMetadata()` using
   `createToolMetadata()` and renders the tool inside `ToolLayout`.

## Writing a blog post

The easiest way is **/admin → Blog posts → New post**. To write one by hand,
add `content/blog/en/<slug>.md`:

```markdown
---
title: "Post title"
description: "One or two sentences for search results."
date: "2026-12-05"
updated: "2026-12-05"   # optional: set when you make a substantive edit
author: "SEO Utilities Team"
draft: true             # optional: keeps the post off the site
---

Intro paragraph. Don't start with a "# Title" line: the page already shows
the title as its only <h1>. Use ## and ### for sections.
```

The sitemap's `lastmod` for a post comes from `updated` (or `date` if there is
no `updated`), so bump `updated` when you change a post.

## SEO conventions

- Every page builds its metadata with `createMetadata()` / `createToolMetadata()`
  in `lib/metadata.ts`, which sets a self-referencing canonical URL and the
  default share image. Don't add a canonical to the root layout: every page
  that doesn't set its own would inherit it.
- One `<h1>` per page.
- Structured data logos must be raster images (`/logo.png`), not `.ico` or SVG.
