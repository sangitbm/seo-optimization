import { type Tool } from "./tools-data";
import { siteSettings } from "./site-settings";

const SITE_URL = "https://seoopti.vercel.app";
const SITE_NAME = siteSettings.siteName;

/** Default social share image (1200×630) used when a page has no image of its own. */
const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/og-image.png`,
  width: 1200,
  height: 630,
  alt: "SEO Utilities — Free online SEO tools",
};

/** Raster logo for structured data (Google does not accept .ico or SVG logos). */
const SITE_LOGO = `${SITE_URL}/logo.png`;

export function createMetadata({
  title,
  description,
  slug,
  noIndex = false,
  titleSuffix,
}: {
  title: string;
  description: string;
  slug?: string;
  noIndex?: boolean;
  /** Optional suffix appended as "Title — Suffix". The site name is added
   *  automatically once via the title template in app/layout.tsx, so it
   *  must never be included here. */
  titleSuffix?: string;
}) {
  const path = slug ? `/${slug}` : "";
  const url = `${SITE_URL}${path}`;
  const fullTitle = titleSuffix ? `${title} — ${titleSuffix}` : title;

  return {
    title: fullTitle,
    description,
    ...(noIndex && { robots: "noindex, nofollow" }),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

export function createToolMetadata(tool: Tool) {
  return createMetadata({
    title: tool.name,
    description: tool.description,
    slug: tool.slug,
    titleSuffix: "Free Online Tool",
  });
}

export { SITE_URL, SITE_NAME, SITE_LOGO, DEFAULT_OG_IMAGE };
