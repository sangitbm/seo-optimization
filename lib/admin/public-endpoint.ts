import "server-only";
import { NextResponse } from "next/server";
import { StoreError } from "./store";
import { clientIp, rateLimit } from "./rate-limit";

/** Shared checks for the public form endpoints (/api/contact, /api/subscribe). */

export const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;
const MAX_BODY_BYTES = 20_000;

export function jsonError(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

/**
 * Parses the JSON body after checking origin, size and rate limit.
 * Returns a Response to send back instead when a check fails.
 */
export async function readPublicJson(
  request: Request,
  { bucket, limit, windowMs }: { bucket: string; limit: number; windowMs: number }
): Promise<Record<string, unknown> | Response> {
  // Browsers send Origin on cross-site POSTs; only accept our own pages.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return jsonError("Forbidden", 403);
    } catch {
      return jsonError("Forbidden", 403);
    }
  }

  if (!rateLimit(`${bucket}:${clientIp(request.headers)}`, limit, windowMs)) {
    return jsonError("Too many requests. Please wait a few minutes and try again.", 429);
  }

  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return jsonError("Message is too long.", 413);
  try {
    const data = JSON.parse(text);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error();
    return data as Record<string, unknown>;
  } catch {
    return jsonError("Invalid request.", 400);
  }
}

export function field(data: Record<string, unknown>, name: string, max: number): string | null {
  const value = data[name];
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > max ? null : trimmed;
}

export function storeFailure(e: unknown) {
  if (e instanceof StoreError && e.code === "not_configured") {
    return jsonError("This form isn't available right now. Please email us instead.", 503);
  }
  console.error("[public form]", e);
  return jsonError("Something went wrong on our side. Please try again later.", 500);
}
