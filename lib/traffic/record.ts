import { createHmac } from "node:crypto";
import { identifyBot } from "./bots";
import { pipeline, trafficConfigured, visitorSecret, type Command } from "./redis";

/**
 * Counts visits and crawls. Only daily totals are saved: no IP addresses, no
 * cookies and no record of what one person did. Kept free of Next.js imports
 * because proxy.ts uses it.
 *
 * Keys, one set per day, deleted after RETENTION_DAYS:
 *   traffic:v:<day>  hash: total, p|<path>, c|<country>, t|<city, country>, r|<source>, d|<device>
 *   traffic:u:<day>  HyperLogLog: approximate number of different visitors
 *   traffic:b:<day>  hash: <bot>|<path>
 * And one that isn't per day:
 *   traffic:last     hash: <path> → when Googlebot last fetched it (ms)
 */
export const RETENTION_DAYS = 90;
const TTL = (RETENTION_DAYS + 2) * 86_400;
/** Stops made-up paths from filling the database. */
const MAX_FIELDS = 3000;
const OVERFLOW = "(other)";

/** Days start at midnight here. Change with the TRAFFIC_TIME_ZONE variable. */
export const TIME_ZONE = process.env.TRAFFIC_TIME_ZONE || "Asia/Kathmandu";

const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function dayKey(date = new Date()): string {
  return dayFormat.format(date);
}

/** Record on the live site only, never from preview deployments. */
function enabled(): boolean {
  return trafficConfigured() && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
}

export function cleanPath(value: unknown): string | null {
  if (typeof value !== "string" || !/^\/[\w\-./%]*$/.test(value) || value.length > 150) return null;
  return value.length > 1 ? value.replace(/\/+$/, "") || "/" : value;
}

function header(headers: Headers, name: string, max: number): string {
  let value = headers.get(name) ?? "";
  try {
    value = decodeURIComponent(value);
  } catch {
    // keep it as sent
  }
  return value.replace(/[|\p{Cc}]/gu, " ").trim().slice(0, max);
}

const SEARCH_AND_SOCIAL: [RegExp, string][] = [
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)yahoo\./, "Yahoo"],
  [/(^|\.)(facebook|fb)\.com$/, "Facebook"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "LinkedIn"],
  [/^(t\.co|(.+\.)?(twitter|x)\.com)$/, "X (Twitter)"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)reddit\.com$/, "Reddit"],
  [/(^|\.)(chatgpt|openai)\.com$/, "ChatGPT"],
];

/** null = moved between pages of this site, so not a new arrival. */
export function sourceOf(referrer: unknown, ownHost: string): string | null {
  if (typeof referrer !== "string" || !referrer) return "Direct / unknown";
  let host: string;
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return "Direct / unknown";
  }
  if (host === ownHost) return null;
  const known = SEARCH_AND_SOCIAL.find(([pattern]) => pattern.test(host));
  return known ? known[1] : host.replace(/^www\./, "").slice(0, 80);
}

function deviceOf(userAgent: string): string {
  if (/ipad|tablet|android(?!.*mobile)/i.test(userAgent)) return "Tablet";
  return /mobi|iphone|android/i.test(userAgent) ? "Phone" : "Computer";
}

/** Whether today's hash has reached MAX_FIELDS. */
let full = { key: "", value: false };

async function save(key: string, fields: string[], extra: Command[]): Promise<void> {
  const crowded = full.key === key && full.value;
  const names = crowded ? fields.map((f) => (f === "total" ? f : `${f.split("|")[0]}|${OVERFLOW}`)) : fields;
  const results = await pipeline([
    ...names.map((f): Command => ["HINCRBY", key, f, 1]),
    ["HLEN", key],
    ...extra,
  ]);
  const size = Number(results[names.length]);
  full = { key, value: size >= MAX_FIELDS };
  // First hits of the day: set when the day's keys are deleted
  if (size <= 12) {
    await pipeline([key, key.replace(":v:", ":u:")].map((k): Command => ["EXPIRE", k, TTL]));
  }
}

/** A page view by a person, reported by <TrafficBeacon />. */
export async function recordVisit(headers: Headers, ip: string, path: string, source: string | null) {
  const userAgent = headers.get("user-agent") ?? "";
  if (!enabled() || !userAgent || identifyBot(userAgent) || /headless/i.test(userAgent)) return;

  const day = dayKey();
  const country = header(headers, "x-vercel-ip-country", 2).toUpperCase() || "??";
  const city = header(headers, "x-vercel-ip-city", 60);
  // One-way and different every day, and only its trace in a counter is kept
  const visitor = createHmac("sha256", visitorSecret()).update(`${day}|${ip}|${userAgent}`).digest("base64url");

  await save(
    `traffic:v:${day}`,
    [
      "total",
      `p|${path}`,
      `c|${country}`,
      `d|${deviceOf(userAgent)}`,
      ...(city ? [`t|${city}, ${country}`] : []),
      ...(source ? [`r|${source}`] : []),
    ],
    [["PFADD", `traffic:u:${day}`, visitor]]
  );
}

/** A page fetched by a crawler, seen by proxy.ts. */
export async function recordCrawl(userAgent: string, rawPath: string) {
  const bot = identifyBot(userAgent);
  const path = cleanPath(rawPath);
  if (!enabled() || !bot || !path) return;
  await save(
    `traffic:b:${dayKey()}`,
    [`${bot}|${path}`],
    bot === "Googlebot" ? [["HSET", "traffic:last", path, Date.now()]] : []
  );
}
