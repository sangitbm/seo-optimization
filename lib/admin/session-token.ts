import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signed, expiring session token for the admin cookie:
 *   v1.<expiresAtMs>.<base64url HMAC-SHA256>
 * No user data is stored in it; it only proves the password was entered.
 * Kept free of Next.js imports so proxy.ts can use it too.
 */

export const SESSION_COOKIE = "seo_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function deriveSessionSecret(password: string, explicitSecret: string): string | null {
  if (explicitSecret) return explicitSecret;
  if (!password) return null;
  return createHash("sha256").update(`seo-admin-session:${password}`).digest("hex");
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSessionToken(secret: string, now = Date.now()): string {
  const payload = `v1.${now + SESSION_TTL_SECONDS * 1000}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function verifySessionToken(
  token: string | undefined,
  secret: string | null,
  now = Date.now()
): boolean {
  if (!token || !secret) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const expiresAt = Number(parts[1]);
  if (!Number.isFinite(expiresAt) || expiresAt <= now) return false;
  const expected = Buffer.from(sign(`${parts[0]}.${parts[1]}`, secret));
  const actual = Buffer.from(parts[2]);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function passwordsMatch(input: string, expected: string): boolean {
  if (!expected) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}
