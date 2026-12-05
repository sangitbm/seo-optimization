import LZString from "lz-string";

/**
 * Link in Bio profiles live entirely inside the /bio?d=… URL (and so inside
 * the QR code). Shorter URLs make simpler, easier-to-scan QR codes, so the
 * current format is a compact array. Links made with the older object format
 * are still read, so QR codes people already printed keep working.
 *
 *   v1 (old): {"n":name,"b":bio,"t":"dark","l":[{"p":"ig","u":"user","n":"label"}]}
 *   v2 (new): [2,name,bio,"d",["ig","user"],["web","site.com","label"]]
 */

export type Platform = "tw" | "ig" | "li" | "yt" | "gh" | "fb" | "tk" | "web";
export type Theme = "dark" | "light" | "colorful";

export interface BioLink {
  p: Platform;
  u: string;
  n?: string;
}

export interface BioProfile {
  n: string;
  b: string;
  t: Theme;
  l: BioLink[];
}

export const PLATFORM_IDS: Platform[] = ["tw", "ig", "li", "yt", "gh", "fb", "tk", "web"];
const THEME_CODES: Record<Theme, string> = { dark: "d", light: "l", colorful: "c" };
const THEMES_BY_CODE: Record<string, Theme> = { d: "dark", l: "light", c: "colorful" };

export const LIMITS = { name: 40, bio: 150, links: 7, username: 100, url: 200, label: 40 };

function isPlatform(value: unknown): value is Platform {
  return typeof value === "string" && (PLATFORM_IDS as string[]).includes(value);
}

export function encodeProfile(profile: BioProfile): string {
  const compact: unknown[] = [2, profile.n, profile.b, THEME_CODES[profile.t]];
  for (const link of profile.l) {
    compact.push(link.n ? [link.p, link.u, link.n] : [link.p, link.u]);
  }
  return LZString.compressToEncodedURIComponent(JSON.stringify(compact));
}

function validLink(link: BioLink): boolean {
  const max = link.p === "web" ? LIMITS.url : LIMITS.username;
  return link.u.length > 0 && link.u.length <= max && (link.n === undefined || link.n.length <= LIMITS.label);
}

/** Returns null for anything that isn't a valid profile (old or new format). */
export function decodeProfile(encoded: string): BioProfile | null {
  let parsed: unknown;
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    parsed = JSON.parse(json);
  } catch {
    return null;
  }

  let profile: BioProfile | null = null;

  if (Array.isArray(parsed) && parsed[0] === 2) {
    const [, n, b, t, ...rest] = parsed;
    if (typeof n !== "string" || typeof b !== "string" || typeof t !== "string" || !THEMES_BY_CODE[t]) return null;
    const links: BioLink[] = [];
    for (const item of rest) {
      if (!Array.isArray(item) || !isPlatform(item[0]) || typeof item[1] !== "string") return null;
      if (item[2] !== undefined && typeof item[2] !== "string") return null;
      links.push(item[2] ? { p: item[0], u: item[1], n: item[2] } : { p: item[0], u: item[1] });
    }
    profile = { n, b, t: THEMES_BY_CODE[t], l: links };
  } else if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
    // v1: the original object format
    const o = parsed as Partial<BioProfile>;
    if (
      typeof o.n !== "string" ||
      typeof o.b !== "string" ||
      !(o.t === "dark" || o.t === "light" || o.t === "colorful") ||
      !Array.isArray(o.l)
    ) {
      return null;
    }
    const links: BioLink[] = [];
    for (const l of o.l) {
      if (!l || typeof l !== "object" || !isPlatform(l.p) || typeof l.u !== "string") return null;
      if (l.n !== undefined && typeof l.n !== "string") return null;
      links.push(l.n ? { p: l.p, u: l.u, n: l.n } : { p: l.p, u: l.u });
    }
    profile = { n: o.n, b: o.b, t: o.t, l: links };
  }

  if (!profile) return null;
  if (profile.n.length > LIMITS.name || profile.b.length > LIMITS.bio || profile.l.length > LIMITS.links) return null;
  if (!profile.l.every(validLink)) return null;
  if (!profile.n && profile.l.length === 0) return null;
  return profile;
}

/** Where a link goes. Only http(s) URLs are ever produced. */
export function linkHref(link: BioLink, urlPrefix: string): string {
  if (link.p === "web") {
    const url = /^https?:\/\//i.test(link.u) ? link.u : `https://${link.u}`;
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "#";
    } catch {
      return "#";
    }
  }
  return `${urlPrefix}${encodeURI(link.u.replace(/^@/, ""))}`;
}
