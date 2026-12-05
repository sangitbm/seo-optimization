import Script from "next/script";
import { Toaster } from "@/components/ui/sonner";
import { CookieConsent } from "@/components/cookie-consent";
import { AdSenseLoader } from "@/components/adsense-loader";
import { NewsletterPopup } from "@/components/newsletter-popup";
import { siteSettings } from "@/lib/site-settings";
import { isValidAdsenseClientId, isValidGaMeasurementId } from "@/lib/tracking-ids";

/**
 * Scripts and overlays for public pages only (not /admin): notifications
 * (bottom-right), Google Analytics,
 * the cookie banner, AdSense and the newsletter popup. Each is switched on
 * or off from /admin/settings.
 */
export function PublicExtras({ newsletterPopup = true }: { newsletterPopup?: boolean }) {
  const { analytics, ads, newsletter } = siteSettings;
  const gaId = isValidGaMeasurementId(analytics.gaMeasurementId)
    ? analytics.gaMeasurementId
    : null;

  return (
    <>
      <Toaster richColors position="bottom-right" />
      <CookieConsent />
      {gaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}');
            `}
          </Script>
        </>
      )}
      {ads.enabled && isValidAdsenseClientId(ads.adsenseClientId) && (
        <AdSenseLoader clientId={ads.adsenseClientId} />
      )}
      {newsletterPopup && newsletter.popup && (
        <NewsletterPopup delaySeconds={newsletter.popupDelaySeconds} />
      )}
    </>
  );
}
