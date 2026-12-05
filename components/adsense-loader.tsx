"use client";

import Script from "next/script";
import { useCookieConsent } from "@/components/cookie-consent";

/**
 * Loads AdSense (auto ads) once the visitor has opted in to advertising
 * cookies. Only rendered when ads are switched on in /admin/settings.
 * Before switching ads on, set up a Google-certified consent message in
 * AdSense → Privacy & messaging.
 */
export function AdSenseLoader({ clientId }: { clientId: string }) {
  const consent = useCookieConsent();

  if (!consent?.advertising) return null;

  return (
    <Script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
