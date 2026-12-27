import {
  Code,
  Globe,
  Hash,
  Image,
  Languages,
  Link,
  type LucideIcon,
  QrCode,
  RefreshCw,
  Search,
  Settings,
  Share2,
  Tag,
  MessageSquareShare,
  Link2,
  Type,
  FileJson,
  MousePointerClick,
  Contact,
} from "lucide-react";
import rawToolOverrides from "@/content/tools.json";

export interface Tool {
  name: string;
  slug: string;
  /** Search title (no site name), written for the phrase people search. */
  seoTitle?: string;
  description: string;
  shortDescription: string;
  icon: LucideIcon;
  category: ToolCategory;
  keywords: string[];
  dateAdded: string;
  /** Last real change to this tool's page (YYYY-MM-DD), sent to Google in the
   *  sitemap. Falls back to TOOLS_UPDATED. */
  dateUpdated?: string;
  popular: boolean;
}

/**
 * When all tool pages last changed together (18 Dec 2026: new search titles).
 * Change it only for real edits: Google ignores dates that prove wrong. For a
 * change to one tool, set that tool's `dateUpdated` instead.
 */
export const TOOLS_UPDATED = "2026-12-18";

export type ToolCategory =
  | "Meta Tags"
  | "Structured Data"
  | "Technical SEO"
  | "Social Media"
  | "Content"
  | "Utilities";

export const categories: ToolCategory[] = [
  "Meta Tags",
  "Structured Data",
  "Technical SEO",
  "Social Media",
  "Content",
  "Utilities",
];

/**
 * Built-in tools. Each has a page in app/(site)/<slug> and a component in
 * components/tools. Names, descriptions, keywords, the popular flag and
 * visibility can be changed from /admin/tools; those edits are stored in
 * content/tools.json and layered on top of these defaults.
 */
export const baseTools: Tool[] = [
  {
    name: "Meta Tag Generator",
    slug: "meta-tag-generator",
    seoTitle: "Meta Tag Generator: Free SEO Meta Tags",
    description:
      "Generate comprehensive HTML meta tags for your website including title, description, keywords, Open Graph, Twitter Cards, and more. Preview how your page appears in search results.",
    shortDescription:
      "Generate title, description, OG tags, Twitter cards and more.",
    icon: Tag,
    category: "Meta Tags",
    keywords: [
      "meta tags",
      "seo tags",
      "html meta",
      "head tags",
      "meta tag generator",
      "meta description generator",
      "title tag generator",
    ],
    dateAdded: "2025-01-15",
    popular: true,
  },
  {
    name: "Schema Markup Generator",
    slug: "schema-generator",
    seoTitle: "Free Schema Markup Generator (JSON-LD)",
    description:
      "Create structured data markup in JSON-LD format for Google rich results. Supports Organization, Person, Product, Article, FAQ, Event, LocalBusiness, Recipe, and more.",
    shortDescription: "Create JSON-LD structured data for rich snippets.",
    icon: Code,
    category: "Structured Data",
    keywords: [
      "schema markup",
      "json-ld",
      "structured data",
      "rich snippets",
      "json-ld generator",
      "structured data generator",
      "faq schema generator",
    ],
    dateAdded: "2025-01-20",
    popular: true,
  },
  {
    name: "Sitemap Generator",
    slug: "sitemap-generator",
    seoTitle: "Free XML Sitemap Generator",
    description:
      "Generate XML sitemaps for your website. Add URLs with priority, change frequency, and last modified date. Download the sitemap file ready for submission to search engines.",
    shortDescription:
      "Create XML sitemaps with priority and frequency settings.",
    icon: Globe,
    category: "Technical SEO",
    keywords: [
      "xml sitemap",
      "sitemap generator",
      "sitemap.xml",
      "xml sitemap generator",
    ],
    dateAdded: "2025-02-01",
    popular: true,
  },
  {
    name: "Robots.txt Generator",
    slug: "robots-txt-generator",
    seoTitle: "Free Robots.txt Generator",
    description:
      "Create a robots.txt file visually. Add user-agent rules, allow/disallow directives, sitemap references, and crawl delay settings. Download the file instantly.",
    shortDescription: "Build robots.txt visually with allow/disallow rules.",
    icon: Settings,
    category: "Technical SEO",
    keywords: [
      "robots.txt",
      "crawlers",
      "web crawling",
      "bot directives",
      "robots.txt generator",
      "robots txt file",
    ],
    dateAdded: "2025-02-10",
    popular: true,
  },
  {
    name: "Open Graph Image Generator",
    slug: "open-graph-generator",
    seoTitle: "Open Graph Image Generator (OG Image)",
    description:
      "Design and export Open Graph images for social media sharing. Customize background colors, gradients, titles, and subtitles. Export as PNG for Facebook, LinkedIn, and more.",
    shortDescription:
      "Design OG images with custom colors, text, and gradients.",
    icon: Image,
    category: "Social Media",
    keywords: [
      "og image",
      "social image",
      "open graph image",
      "share image",
      "og image generator",
    ],
    dateAdded: "2025-02-15",
    popular: false,
  },
  {
    name: "Twitter Card Generator",
    slug: "twitter-card-generator",
    seoTitle: "Twitter Card Generator & Preview (X)",
    description:
      "Generate Twitter Card meta tags with live preview. Support for Summary and Summary with Large Image card types. Copy the HTML instantly.",
    shortDescription: "Create Twitter Card meta tags with live preview.",
    icon: MessageSquareShare,
    category: "Social Media",
    keywords: [
      "twitter card",
      "twitter meta tags",
      "twitter seo",
      "twitter card generator",
      "x card preview",
    ],
    dateAdded: "2025-02-20",
    popular: false,
  },
  {
    name: "Canonical URL Generator",
    slug: "canonical-url-generator",
    seoTitle: "Canonical Tag Generator: rel=canonical",
    description:
      "Generate canonical link tags to prevent duplicate content issues. Enter your preferred URL and get the HTML tag ready to paste into your page head.",
    shortDescription:
      "Generate canonical link tags for duplicate content prevention.",
    icon: Link,
    category: "Meta Tags",
    keywords: [
      "canonical url",
      "canonical tag",
      "duplicate content",
      "canonical tag generator",
      "rel canonical",
    ],
    dateAdded: "2025-03-01",
    popular: false,
  },
  {
    name: "Hreflang Generator",
    slug: "hreflang-generator",
    seoTitle: "Free Hreflang Tag Generator",
    description:
      "Generate hreflang alternate link tags for multilingual websites. Add language and region codes with their corresponding URLs to help search engines serve the right content.",
    shortDescription: "Create hreflang tags for multilingual SEO.",
    icon: Languages,
    category: "Meta Tags",
    keywords: [
      "hreflang",
      "multilingual seo",
      "language tags",
      "international seo",
      "hreflang tag generator",
      "hreflang tags",
    ],
    dateAdded: "2025-03-10",
    popular: false,
  },
  {
    name: "Redirect Generator",
    slug: "redirect-generator",
    seoTitle: "301 Redirect Generator (.htaccess, Nginx)",
    description:
      "Generate redirect configurations for Apache (.htaccess), Nginx, Vercel, and Netlify. Support for 301 permanent and 302 temporary redirects.",
    shortDescription:
      "Generate redirect rules for Apache, Nginx, Vercel & Netlify.",
    icon: RefreshCw,
    category: "Technical SEO",
    keywords: [
      "redirects",
      "301 redirect",
      "htaccess",
      "nginx redirect",
      "301 redirect generator",
      "htaccess redirect generator",
    ],
    dateAdded: "2025-03-15",
    popular: false,
  },
  {
    name: "Keyword Density Checker",
    slug: "keyword-density-checker",
    seoTitle: "Keyword Density Checker: Free SEO Tool",
    description:
      "Analyze the keyword density of your content. Get word count, keyword frequency, density percentages, and a table of the most frequently used words.",
    shortDescription: "Analyze word count, keyword frequency, and density.",
    icon: Search,
    category: "Content",
    keywords: [
      "keyword density",
      "word count",
      "content analysis",
      "seo analysis",
      "keyword density checker",
      "keyword density tool",
    ],
    dateAdded: "2025-03-20",
    popular: true,
  },
  {
    name: "Meta Tag Preview",
    slug: "meta-tag-preview",
    seoTitle: "Meta Tag Preview: Google & Social",
    description:
      "Preview how your page will appear on Google Search, Facebook, and Twitter. Enter your title, description, and URL to see realistic previews across platforms.",
    shortDescription: "Preview your page on Google, Facebook, and Twitter.",
    icon: Share2,
    category: "Meta Tags",
    keywords: [
      "serp preview",
      "google preview",
      "social preview",
      "meta tag preview",
      "meta tag checker",
    ],
    dateAdded: "2025-04-01",
    popular: true,
  },
  {
    name: "Slug Generator",
    slug: "slug-generator",
    seoTitle: "URL Slug Generator: SEO-Friendly URLs",
    description:
      "Convert page titles and text into SEO-friendly URL slugs. Removes special characters, handles multiple languages, and creates clean, readable URLs.",
    shortDescription: "Convert titles into clean, SEO-friendly URL slugs.",
    icon: Hash,
    category: "Utilities",
    keywords: [
      "url slug",
      "slug generator",
      "seo url",
      "friendly url",
      "url slug generator",
    ],
    dateAdded: "2025-04-15",
    popular: false,
  },
  {
    name: "QR Code Generator",
    slug: "qr-code-generator",
    seoTitle: "Free QR Code Generator Online (PNG & SVG)",
    description:
      "Generate QR codes from any URL or text. Customize colors and size. Download as PNG or SVG for print and digital use.",
    shortDescription: "Generate customizable QR codes in PNG and SVG.",
    icon: QrCode,
    category: "Utilities",
    keywords: [
      "qr code",
      "qr generator",
      "qr code maker",
      "qr code generator",
      "free qr code generator",
    ],
    dateAdded: "2025-05-15",
    popular: true,
  },
  {
    name: "UTM Link Builder",
    slug: "utm-builder",
    seoTitle: "Free UTM Builder for Google Analytics (GA4)",
    description:
      "Generate custom Google Analytics UTM tracking links to track your marketing campaigns accurately. Build links for social media, email, and CPC campaigns.",
    shortDescription: "Create Google Analytics UTM tracking URLs.",
    icon: Link2,
    category: "Utilities",
    keywords: [
      "utm builder",
      "utm tracking",
      "google analytics link",
      "campaign url builder",
      "utm generator",
    ],
    dateAdded: "2026-08-09",
    popular: true,
  },
  {
    name: "Word & Character Counter",
    slug: "word-counter",
    seoTitle: "Word Counter & Character Counter",
    description:
      "A fast, free online word counter, character counter, and keyword density analyzer. Perfect for writing meta descriptions, tweets, and SEO-optimized blog content.",
    shortDescription: "Count words, characters, and analyze keyword density.",
    icon: Type,
    category: "Content",
    keywords: [
      "word counter",
      "character count",
      "letter counter",
      "text length",
      "character counter",
      "word count",
    ],
    dateAdded: "2026-08-09",
    popular: false,
  },
  {
    name: "JSON Formatter & Validator",
    slug: "json-formatter",
    seoTitle: "JSON Formatter and Validator Online",
    description:
      "Beautify, format, and validate your JSON code. Catch syntax errors quickly before deploying your Structured Data (JSON-LD) or API payloads.",
    shortDescription: "Beautify, format, and validate JSON code.",
    icon: FileJson,
    category: "Utilities",
    keywords: [
      "json formatter",
      "json validator",
      "json beautifier",
      "format json",
    ],
    dateAdded: "2026-08-10",
    popular: true,
  },
  {
    name: "Google SERP Simulator",
    slug: "serp-simulator",
    seoTitle: "SERP Simulator: Google Snippet Preview",
    description:
      "Preview how your web page will look in Google's search results. See if your title tag or meta description is too long and will get truncated on Desktop or Mobile.",
    shortDescription: "Preview your web page in Google's search results.",
    icon: MousePointerClick,
    category: "Meta Tags",
    keywords: [
      "serp simulator",
      "google snippet preview",
      "meta description preview",
      "serp preview tool",
    ],
    dateAdded: "2026-08-10",
    popular: true,
  },
  {
    name: "Link in Bio Generator",
    slug: "social-profile-generator",
    seoTitle: "Free Link in Bio Tool with QR Code",
    description:
      "Create a beautiful, mobile-friendly Link in Bio page with all your social profiles. Generates a single QR code you can share anywhere. 100% free and hosted entirely in the QR code.",
    shortDescription:
      "Create a Link in Bio page and share it via a single QR code.",
    icon: Contact,
    category: "Social Media",
    keywords: [
      "link in bio",
      "social profile",
      "multiple links qr code",
      "linktree alternative",
      "qr code bio",
      "link in bio generator",
      "bio link qr code",
    ],
    dateAdded: "2026-08-12",
    popular: true,
  },
];

/** Fields of a tool that the admin dashboard can change. */
export interface ToolOverride {
  hidden?: boolean;
  name?: string;
  shortDescription?: string;
  description?: string;
  keywords?: string[];
  popular?: boolean;
}

export type ToolOverrides = Record<string, ToolOverride>;

export interface ManagedTool extends Tool {
  hidden: boolean;
}

/** Apply admin overrides to the built-in tools. Unknown slugs are ignored. */
export function applyToolOverrides(overrides: ToolOverrides): ManagedTool[] {
  return baseTools.map((tool) => {
    const o = overrides[tool.slug] ?? {};
    return {
      ...tool,
      name: o.name?.trim() || tool.name,
      shortDescription: o.shortDescription?.trim() || tool.shortDescription,
      description: o.description?.trim() || tool.description,
      keywords:
        o.keywords && o.keywords.length > 0 ? o.keywords : tool.keywords,
      popular: o.popular ?? tool.popular,
      hidden: o.hidden ?? false,
    };
  });
}

const toolOverrides = rawToolOverrides as ToolOverrides;

/** Every tool, including hidden ones (tool pages and the admin use this). */
export const allTools: ManagedTool[] = applyToolOverrides(toolOverrides);

/** Tools visible on the public site: homepage, search, footer, sitemap. */
export const tools: Tool[] = allTools.filter((t) => !t.hidden);

/** Slugs hidden from the admin dashboard; next.config.ts redirects them home. */
export const hiddenToolSlugs: string[] = allTools
  .filter((t) => t.hidden)
  .map((t) => t.slug);

/**
 * Looks a tool up by slug, including hidden tools, so every tool page can
 * still build. Hidden tools are redirected away in next.config.ts.
 */
export function getToolBySlug(slug: string): Tool | undefined {
  return allTools.find((t) => t.slug === slug);
}

export function getToolsByCategory(category: ToolCategory): Tool[] {
  return tools.filter((t) => t.category === category);
}

export function getPopularTools(): Tool[] {
  return tools.filter((t) => t.popular);
}

export function getRecentTools(count = 6): Tool[] {
  return [...tools]
    .sort(
      (a, b) =>
        new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime(),
    )
    .slice(0, count);
}

export function searchTools(query: string): Tool[] {
  const q = query.toLowerCase().trim();
  if (!q) return tools;
  return tools.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.keywords.some((k) => k.includes(q)) ||
      t.category.toLowerCase().includes(q),
  );
}
