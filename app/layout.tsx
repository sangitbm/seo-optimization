import type { Metadata } from "next";
import Script from "next/script";
import { ThemeProvider } from "@/components/theme-provider";
import { siteSettings, socialProfiles } from "@/lib/site-settings";
import { SITE_URL, SITE_LOGO, DEFAULT_OG_IMAGE } from "@/lib/metadata";
import { isValidAdsenseClientId } from "@/lib/tracking-ids";
import "@fontsource-variable/geist";
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";

const { siteName, defaultTitle, description, ads, owner } = siteSettings;
// Official profiles and the person behind the site help Google connect the
// brand to its other mentions on the web (its "entity").
const sameAs = socialProfiles().map((p) => p.url);

export const metadata: Metadata = {
  title: {
    default: defaultTitle,
    template: `%s | ${siteName}`,
  },
  applicationName: siteName,
  description,
  metadataBase: new URL(SITE_URL),
  // No site-wide canonical here: each page sets its own (see lib/metadata.ts).
  // A canonical in the root layout would be inherited by pages that don't
  // override it (404, /bio) and point them at the homepage.
  openGraph: {
    title: defaultTitle,
    description,
    url: SITE_URL,
    siteName,
    type: "website",
    locale: "en_US",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description,
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
  },
  ...(isValidAdsenseClientId(ads.adsenseClientId) && {
    other: { "google-adsense-account": ads.adsenseClientId },
  }),
};

/**
 * Root layout shared by the public site, /bio and /admin. Notifications,
 * analytics, the cookie banner, ads and the newsletter popup are added by
 * <PublicExtras />
 * in the public layouts only, so the admin dashboard is never tracked.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ThemeProvider>
          {children}
        </ThemeProvider>
        {/* Google Consent Mode v2 — defaults (before any cookie loads).
            beforeInteractive scripts must live in the root layout. */}
        <Script id="consent-mode-defaults" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent', 'default', {
              'analytics_storage': 'denied',
              'ad_storage': 'denied',
              'ad_user_data': 'denied',
              'ad_personalization': 'denied',
              'wait_for_update': 2000
            });
          `}
        </Script>
        {/* JSON-LD Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": `${SITE_URL}/#website`,
                  "url": SITE_URL,
                  "name": siteName,
                  "description": description,
                  "publisher": {
                    "@id": `${SITE_URL}/#organization`
                  }
                },
                {
                  "@type": "Organization",
                  "@id": `${SITE_URL}/#organization`,
                  "name": siteName,
                  "url": SITE_URL,
                  "logo": {
                    "@type": "ImageObject",
                    "url": SITE_LOGO,
                    "width": 512,
                    "height": 512
                  },
                  ...(sameAs.length > 0 && { "sameAs": sameAs }),
                  ...(owner.name.trim() && {
                    "founder": { "@type": "Person", "name": owner.name.trim() }
                  })
                }
              ]
            }).replace(/</g, "\\u003c")
          }}
        />
      </body>
    </html>
  );
}
