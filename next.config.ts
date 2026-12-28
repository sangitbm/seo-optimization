import type { NextConfig } from "next";

const REMOVED_HOW_TO_POSTS = [
  "canonical-url-generator", "hreflang-generator", "keyword-density-checker",
  "meta-tag-generator", "meta-tag-preview", "open-graph-generator",
  "qr-code-generator", "redirect-generator", "robots-txt-generator",
  "schema-generator", "sitemap-generator", "slug-generator",
  "twitter-card-generator",
];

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
      // The old Vercel address shows the same pages, so Google picked it as
      // the canonical. Send every request there to the real domain.
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: "seoopti.vercel.app" }],
        destination: "https://seopti.com/:path*",
        permanent: true,
      },
      // The "How to use <tool>" posts were removed (they repeated each tool
      // page). Send their old URLs, links and rankings to the tool itself.
      ...REMOVED_HOW_TO_POSTS.map((slug) => ({
        source: `/blog/how-to-use-${slug}`,
        destination: `/${slug}`,
        permanent: true,
      })),
      // Same posts under the old language folders: go straight to the tool
      // instead of through two redirects.
      ...REMOVED_HOW_TO_POSTS.map((slug) => ({
        source: `/:lang(en|es|fr|de|it|pt)/blog/how-to-use-${slug}`,
        destination: `/${slug}`,
        permanent: true,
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
