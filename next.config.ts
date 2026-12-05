import type { NextConfig } from "next";
import fs from "fs";
import path from "path";

/**
 * Tools hidden from /admin/tools (content/tools.json). Their pages still
 * build, but visitors are sent to the homepage until the tool is shown again.
 * Temporary (307) redirects, so search engines keep the URL.
 */
function getHiddenToolSlugs(): string[] {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "content", "tools.json"), "utf-8");
    const overrides = JSON.parse(raw) as Record<string, { hidden?: boolean }>;
    return Object.entries(overrides)
      .filter(([slug, o]) => o?.hidden && /^[a-z0-9-]+$/.test(slug))
      .map(([slug]) => slug);
  } catch {
    return [];
  }
}

const securityHeaders = [
  // Prevent DNS prefetching for privacy
  { key: "X-DNS-Prefetch-Control", value: "on" },
  // Prevent clickjacking — this site should never be embedded in an iframe
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Stop browsers from MIME-sniffing the content type
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Only send the origin as the referrer on cross-origin requests
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Disable unused browser features
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Apply security headers to all routes
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      ...getHiddenToolSlugs().map((slug) => ({
        source: `/${slug}`,
        destination: "/",
        permanent: false,
      })),
      {
        source: "/:lang(en|es|fr|de|it|pt)/:path*",
        destination: "/:path*",
        permanent: true,
      },
      {
        source: "/:lang(en|es|fr|de|it|pt)",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
