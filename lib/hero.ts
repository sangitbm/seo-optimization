import rawHero from "@/content/hero.json";

/**
 * Pictures beside the homepage headline, edited from /admin/hero and stored in
 * content/hero.json. Read at build time, like the site settings.
 */
export interface HeroSlide {
  image: string;
  /** Shown in dark mode. Empty = use `image` in both. */
  darkImage: string;
  alt: string;
}

export interface HeroConfig {
  autoplay: boolean;
  /** How long each picture stays, in seconds. */
  seconds: number;
  slides: HeroSlide[];
}

export const MAX_HERO_SLIDES = 6;
export const HERO_IMAGE_PATTERN = /^\/images\/hero\/[a-z0-9-]+\.(webp|png|jpg)$/;

export function normalizeHero(input: unknown): HeroConfig {
  const h = (input && typeof input === "object" ? input : {}) as Partial<HeroConfig>;
  const seconds = Math.round(Number(h.seconds));
  return {
    autoplay: h.autoplay !== false,
    seconds: seconds >= 2 && seconds <= 30 ? seconds : 5,
    slides: (Array.isArray(h.slides) ? h.slides : [])
      .map((s) => ({
        image: String(s?.image ?? ""),
        darkImage: String(s?.darkImage ?? ""),
        alt: String(s?.alt ?? "").trim(),
      }))
      .filter((s) => HERO_IMAGE_PATTERN.test(s.image) && (!s.darkImage || HERO_IMAGE_PATTERN.test(s.darkImage))),
  };
}

export const heroConfig: HeroConfig = normalizeHero(rawHero);
