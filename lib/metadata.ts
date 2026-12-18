import { SITE_URL } from "./site-url";
import { type Tool } from "./tools-data";
import { siteSettings } from "./site-settings";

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
  socialTitle,
  withSiteName = true,
}: {
  title: string;
  description: string;
  slug?: string;
  noIndex?: boolean;
  /** Optional suffix appended as "Title — Suffix". The site name is added
   *  automatically once via the title template in app/layout.tsx, so it
   *  must never be included here. */
  titleSuffix?: string;
  /** Title for social shares, if it should differ from the search title. */
  socialTitle?: string;
  /** false = use the title as-is, without " | Site Name" (for long titles). */
  withSiteName?: boolean;
}) {
  const path = slug ? `/${slug}` : "";
  const url = `${SITE_URL}${path}`;
  const fullTitle = titleSuffix ? `${title} — ${titleSuffix}` : title;

  const shareTitle = socialTitle || title;

  return {
    title: withSiteName ? fullTitle : { absolute: fullTitle },
    description,
    ...(noIndex && { robots: "noindex, nofollow" }),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: shareTitle,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: shareTitle,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

export function createToolMetadata(tool: Tool) {
  return createMetadata({
    title: tool.seoTitle || tool.name,
    description: tool.description,
    slug: tool.slug,
    titleSuffix: tool.seoTitle ? undefined : "Free Online Tool",
    socialTitle: tool.name,
  });
}

export { SITE_URL, SITE_NAME, SITE_LOGO, DEFAULT_OG_IMAGE };
