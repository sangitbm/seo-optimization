import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  deriveSessionSecret,
  verifySessionToken,
} from "@/lib/admin/session-token";
import { recordCrawl } from "@/lib/traffic/record";

/**
 * 1. Counts pages fetched by crawlers for /admin/traffic. The matcher only runs
 *    this for bots, so people's page loads skip it.
 * 2. Early redirect for the admin dashboard: anyone without a valid session
 *    cookie is sent to /admin/login. This is a convenience, not the security
 *    boundary — every admin page and Server Action calls requireAdmin() too.
 */
export function proxy(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;
  if (pathname !== "/admin" && !pathname.startsWith("/admin/")) {
    if (request.method === "GET") {
      event.waitUntil(
        recordCrawl(request.headers.get("user-agent") ?? "", pathname).catch((e) =>
          console.error("[traffic] crawl", e)
        )
      );
    }
    return NextResponse.next();
  }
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
  matcher: [
    "/admin/:path*",
    {
      // Pages only: no files, API routes or build assets
      source: "/((?!admin|api/|_next/|.*\\..*).*)",
      has: [
        {
          type: "header",
          key: "user-agent",
          value:
            ".*([Bb]ot|BOT|[Cc]rawl|[Ss]pider|Slurp|Mediapartners|GoogleOther|InspectionTool|facebookexternalhit|externalagent|Perplexity|ChatGPT|WhatsApp).*",
        },
      ],
      // Background data requests made while a bot renders a page
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-router-prefetch" },
      ],
    },
  ],
};
