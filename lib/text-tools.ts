/**
 * Shared helpers for the generator tools. Kept dependency-free and pure so
 * they can be unit-tested and reused by every tool that builds HTML, robots,
 * QR payloads or slugs from user input.
 */

/** Escape text for use inside HTML attribute values and element content. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** True for absolute http(s) URLs only (no relative paths, javascript:, data:). */
export function isAbsoluteHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Normalises an hreflang value to Google's format (language[-Script][-REGION],
 * or x-default) and returns null when it isn't a valid code.
 * Accepts common mistakes such as "en_us" or "EN-us" and fixes their case.
 */
export function normalizeHreflang(value: string): string | null {
  const v = value.trim().replace(/_/g, "-");
  if (/^x-default$/i.test(v)) return "x-default";
  const m = v.match(/^([a-z]{2,3})(?:-([a-z]{4}))?(?:-([a-z]{2}|\d{3}))?$/i);
  if (!m) return null;
  const [, lang, script, region] = m;
  let out = lang.toLowerCase();
  if (script) out += "-" + script[0].toUpperCase() + script.slice(1).toLowerCase();
  if (region) out += "-" + region.toUpperCase();
  return out;
}

/**
 * URL slug from any title. Keeps letters and numbers from every script
 * (so Nepali, Hindi, Arabic titles work), strips accents from Latin letters,
 * and collapses every run of other characters into one separator.
 */
export function slugify(text: string, separator = "-", lowercase = true, maxLength = 0): string {
  const sep = separator || "-";
  let slug = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // Latin accents: é → e
    .normalize("NFC")
    .replace(/['’]/g, "") // don't → dont, not don-t
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, sep)
    .split(sep)
    .filter(Boolean)
    .join(sep);
  if (lowercase) slug = slug.toLowerCase();
  if (maxLength > 0 && slug.length > maxLength) {
    slug = slug.slice(0, maxLength);
    // don't end on a separator or in the middle of a word if a break is near
    const lastSep = slug.lastIndexOf(sep);
    if (lastSep > maxLength * 0.6) slug = slug.slice(0, lastSep);
    slug = slug.replace(new RegExp(`${escapeRegExp(sep)}+$`), "");
  }
  return slug;
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Words for counting: letters/numbers in any script, with inner apostrophes and hyphens. */
export function wordsOf(text: string): string[] {
  return text.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’-][\p{L}\p{M}\p{N}]+)*/gu) ?? [];
}

/**
 * Sentence count. A sentence ends at . ! ? or the Devanagari danda (। ॥)
 * followed by whitespace or the end of the text, so "example.com", "3.5"
 * and "e.g." in the middle of a sentence don't split it.
 */
export function countSentences(text: string): number {
  const parts = text
    .split(/[.!?।॥]+(?=\s|$)|\n{2,}/u)
    .filter((s) => /[\p{L}\p{N}]/u.test(s));
  return parts.length;
}

/** User-perceived characters (an emoji or a Devanagari syllable piece counts once per grapheme). */
export function countCharacters(text: string): number {
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment(t: string): Iterable<unknown> } }).Segmenter;
  if (Seg) return Array.from(new Seg(undefined, { granularity: "grapheme" }).segment(text)).length;
  return Array.from(text).length;
}

/** Escape a value for the WIFI: QR format (\ ; , : " must be backslash-escaped). */
export function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

/** Escape a value for a vCard 3.0 property (\ , ; and newlines). */
export function escapeVcard(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
}
