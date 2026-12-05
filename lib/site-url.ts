/**
 * The site's public address, used for canonical tags, the sitemap,
 * robots.txt, structured data and share links.
 *
 * Set NEXT_PUBLIC_SITE_URL in Vercel (e.g. https://www.example.com) when the
 * site moves to its own domain, then redeploy. It's read at build time, so
 * the same value reaches server and browser code.
 */
const DEFAULT_SITE_URL = "https://seoopti.vercel.app";

function normalize(value: string | undefined): string {
  const raw = (value ?? "").trim().replace(/\/+$/, "");
  if (!raw) return DEFAULT_SITE_URL;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return DEFAULT_SITE_URL;
    return url.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE_URL: string = normalize(process.env.NEXT_PUBLIC_SITE_URL);

/** Host name only, e.g. "seoopti.vercel.app", for display. */
export const SITE_HOST: string = new URL(SITE_URL).host;
