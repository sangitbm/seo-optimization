import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  deriveSessionSecret,
  verifySessionToken,
} from "@/lib/admin/session-token";

/**
 * Early redirect for the admin dashboard: anyone without a valid session
 * cookie is sent to /admin/login. This is a convenience, not the security
 * boundary — every admin page and Server Action calls requireAdmin() too.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();

  const secret = deriveSessionSecret(
    (process.env.ADMIN_PASSWORD ?? "").trim(),
    (process.env.ADMIN_SESSION_SECRET ?? "").trim()
  );
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (verifySessionToken(token, secret)) return NextResponse.next();

  const login = new URL("/admin/login", request.url);
  if (pathname !== "/admin") login.searchParams.set("next", pathname);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/admin/:path*"],
};
