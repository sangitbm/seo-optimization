import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminPassword, getSessionSecretSetting } from "./config";
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  createSessionToken,
  deriveSessionSecret,
  verifySessionToken,
} from "./session-token";

export function getSessionSecret(): string | null {
  return deriveSessionSecret(getAdminPassword(), getSessionSecretSetting());
}

/** True when the request carries a valid admin session cookie. */
export const isAdmin = cache(async (): Promise<boolean> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifySessionToken(token, getSessionSecret());
});

/**
 * Call at the top of every admin page and Server Action. proxy.ts only does
 * an early redirect; this is the real check, close to the data.
 */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function startSession(): Promise<void> {
  const secret = getSessionSecret();
  if (!secret) throw new Error("ADMIN_PASSWORD is not set");
  (await cookies()).set(SESSION_COOKIE, createSessionToken(secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    // Only sent to /admin pages (and the Server Actions they post to)
    path: "/admin",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function endSession(): Promise<void> {
  // Expire the cookie on the same path it was set on
  (await cookies()).set(SESSION_COOKIE, "", { path: "/admin", maxAge: 0 });
}
