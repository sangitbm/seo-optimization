import rawSettings from "@/content/settings.json";

/**
 * Site-wide settings, edited from /admin/settings and stored in
 * content/settings.json. Read at build time: a change goes live when the
 * site redeploys (Vercel does this automatically on every commit).
 */
export interface SiteSettings {
  siteName: string;
  defaultTitle: string;
  description: string;
  contactEmail: string;
  /** The person or business behind the site (shown on About, used in structured data). */
  owner: {
    name: string;
    bio: string;
  };
  /** Official profile URLs. Linked in the footer and as schema.org "sameAs". */
  social: Record<SocialNetwork, string>;
  analytics: {
    /** Google Analytics 4 measurement ID, e.g. G-XXXXXXX. Empty disables GA. */
    gaMeasurementId: string;
  };
  ads: {
    /** Loads AdSense (auto ads) for visitors who accept advertising cookies. */
    enabled: boolean;
    adsenseClientId: string;
  };
  announcement: {
    enabled: boolean;
    text: string;
    linkText: string;
    linkUrl: string;
  };
  contactForm: {
    enabled: boolean;
  };
  newsletter: {
    footerSignup: boolean;
    popup: boolean;
    popupDelaySeconds: number;
  };
}

export const SOCIAL_NETWORKS = ["x", "facebook", "linkedin", "youtube", "instagram", "github"] as const;
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "SEO Utilities",
  defaultTitle: "SEO Utilities — Free Online SEO Tools",
  description:
    "Free online SEO tools for developers and marketers. Generate meta tags, schema markup, sitemaps, robots.txt, and more. No sign-up required.",
  contactEmail: "",
  owner: { name: "", bio: "" },
  social: { x: "", facebook: "", linkedin: "", youtube: "", instagram: "", github: "" },
  analytics: { gaMeasurementId: "" },
  ads: { enabled: false, adsenseClientId: "" },
  announcement: { enabled: false, text: "", linkText: "", linkUrl: "" },
  contactForm: { enabled: true },
  newsletter: { footerSignup: true, popup: false, popupDelaySeconds: 5 },
};

/** Fill in any missing keys with defaults so older JSON files keep working. */
export function normalizeSettings(input: unknown): SiteSettings {
  const s = (input && typeof input === "object" ? input : {}) as Partial<SiteSettings>;
  return {
    ...DEFAULT_SETTINGS,
    ...s,
    owner: { ...DEFAULT_SETTINGS.owner, ...s.owner },
    social: { ...DEFAULT_SETTINGS.social, ...s.social },
    analytics: { ...DEFAULT_SETTINGS.analytics, ...s.analytics },
    ads: { ...DEFAULT_SETTINGS.ads, ...s.ads },
    announcement: { ...DEFAULT_SETTINGS.announcement, ...s.announcement },
    contactForm: { ...DEFAULT_SETTINGS.contactForm, ...s.contactForm },
    newsletter: { ...DEFAULT_SETTINGS.newsletter, ...s.newsletter },
  };
}

export const siteSettings: SiteSettings = normalizeSettings(rawSettings);

/** Social profile URLs that are filled in and valid (https only). */
export function socialProfiles(settings: SiteSettings = siteSettings): { network: SocialNetwork; url: string }[] {
  return SOCIAL_NETWORKS.map((network) => ({ network, url: settings.social[network].trim() })).filter(({ url }) => {
    try {
      return new URL(url).protocol === "https:";
    } catch {
      return false;
    }
  });
}
