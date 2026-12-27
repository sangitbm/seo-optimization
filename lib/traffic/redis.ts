/**
 * Minimal Redis REST client (Upstash), so no extra package is needed. Used by
 * proxy.ts too, so it must stay free of Next.js imports.
 *
 * The Vercel Marketplace integration sets KV_REST_API_URL and
 * KV_REST_API_TOKEN; a database made on upstash.com uses UPSTASH_REDIS_REST_*.
 */
export type Command = (string | number)[];

function credentials() {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").trim();
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

export function trafficConfigured(): boolean {
  return credentials() !== null;
}

/** Secret for hashing visitors. Only needs to be private and stable for a day. */
export function visitorSecret(): string {
  return credentials()?.token ?? "";
}

export async function pipeline(commands: Command[]): Promise<unknown[]> {
  const auth = credentials();
  if (!auth) throw new Error("Traffic database is not configured");
  const res = await fetch(`${auth.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${auth.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Traffic database answered ${res.status}`);
  const rows = (await res.json()) as { result?: unknown; error?: string }[];
  const failed = rows.find((r) => r.error);
  if (failed) throw new Error(`Traffic database: ${failed.error}`);
  return rows.map((r) => r.result);
}
