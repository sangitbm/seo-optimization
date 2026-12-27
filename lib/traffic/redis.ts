import { createClient } from "redis";

/**
 * Talks to the Redis database behind the Traffic page. Used by proxy.ts too, so
 * it must stay free of Next.js imports. Works with either database offered in
 * Vercel → Storage:
 *   Redis    sets REDIS_URL
 *   Upstash  sets KV_REST_API_URL and KV_REST_API_TOKEN
 *            (UPSTASH_REDIS_REST_* when made on upstash.com)
 */
export type Command = (string | number)[];

const TIMEOUT_MS = 5000;

function restCredentials() {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").trim();
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

function redisUrl(): string {
  return (process.env.REDIS_URL || "").trim();
}

export function trafficConfigured(): boolean {
  return restCredentials() !== null || redisUrl() !== "";
}

/** Secret for hashing visitors. Only needs to be private and stable for a day. */
export function visitorSecret(): string {
  return restCredentials()?.token ?? redisUrl();
}

async function overRest({ url, token }: { url: string; token: string }, commands: Command[]) {
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Traffic database answered ${res.status}`);
  const rows = (await res.json()) as { result?: unknown; error?: string }[];
  const failed = rows.find((r) => r.error);
  if (failed) throw new Error(`Traffic database: ${failed.error}`);
  return rows.map((r) => r.result);
}

/**
 * Opens a connection per call and closes it again. Serverless functions are
 * paused between requests, which would leave a shared connection dead, and the
 * free plan allows only a few open connections.
 */
async function overConnection(url: string, commands: Command[]) {
  const client = createClient({
    url,
    RESP: 2, // hashes come back as flat lists, the same as over REST
    socket: { connectTimeout: TIMEOUT_MS, reconnectStrategy: false },
  });
  client.on("error", () => {}); // reported by the calls below
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      client.connect().then(() => Promise.all(commands.map((c) => client.sendCommand(c.map(String))))),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Traffic database took too long to answer")), TIMEOUT_MS);
      }),
    ]);
  } finally {
    clearTimeout(timer);
    client.destroy();
  }
}

/** Runs the commands in order and returns one result for each. */
export async function pipeline(commands: Command[]): Promise<unknown[]> {
  const rest = restCredentials();
  if (rest) return overRest(rest, commands);
  const url = redisUrl();
  if (!url) throw new Error("Traffic database is not configured");
  return overConnection(url, commands);
}
