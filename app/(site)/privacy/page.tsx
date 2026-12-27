import { createMetadata } from "@/lib/metadata";
import { siteSettings } from "@/lib/site-settings";

export const metadata = createMetadata({
  title: "Privacy Policy",
  description: "Read our privacy policy to understand how we protect your data.",
  slug: "privacy",
});

export default function PrivacyPage() {
  const { contactEmail } = siteSettings;
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="prose prose-stone prose-a:text-brand dark:prose-invert max-w-none">
        <h1 className="mb-6 text-4xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="text-muted-foreground">Last updated: December 27, 2026</p>

        <h2>1. Information We Collect</h2>
        <p>
          SEO Utilities is designed with privacy in mind. You don't need an account to use our tools. We only collect personal information that you choose to send us, through the contact form or the newsletter signup (see section 3).
        </p>
        <p>
          We use Google Analytics to collect anonymous usage data (such as page views and interactions) to help us improve our tools.
        </p>
        <p>
          We also keep our own simple visit counts: which pages are viewed, the approximate country and city, the site a visitor came from, and whether they used a phone, tablet or computer. These are saved only as daily totals and deleted after about 90 days. This uses no cookies, and we do not save IP addresses. To estimate how many different people visit, our server turns the IP address and browser type into a scrambled code that changes every day and cannot be read back.
        </p>

        <h2>2. How Our Tools Work</h2>
        <p>
          All data processing for our tools happens client-side, directly in your web browser. When you use tools like the JSON Formatter or Meta Tag Generator, your text or code is never sent to our servers.
        </p>

        <h2>3. Contact Form and Newsletter</h2>
        <p>
          When you send a message through our <a href="/contact">contact form</a>, we store your name, email address, subject, message and the date you sent it. When you subscribe to our newsletter, we store your email address, the page you signed up from and the date.
        </p>
        <p>
          We use this information only to reply to you and, if you subscribed, to send you new tools and SEO tips. It is kept in a private storage repository on GitHub that only the site owner can access. We do not sell it or share it with anyone else.
        </p>
        <p>
          We keep messages and subscriber emails until they are no longer needed or you ask us to delete them. To unsubscribe, see what we hold about you or have it deleted, {contactEmail ? (
            <>email us at <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</>
          ) : (
            <>contact us through the <a href="/contact">contact page</a>.</>
          )}
        </p>
        <p>
          To prevent spam, our server briefly checks your IP address when you submit a form. It is held in memory for a few minutes and is not saved. Our hosting provider (Vercel) may also keep standard server logs, including IP addresses, for security.
        </p>

        <h2>4. Google AdSense and the DoubleClick DART Cookie</h2>
        <p>
          Google, as a third-party vendor, uses cookies to serve ads on our site. Google's use of the DART cookie enables it to serve ads to our users based on their visit to our site and other sites on the Internet.
        </p>
        <p>
          Users may opt out of the use of the DART cookie by visiting the Google Ad and Content Network privacy policy. We have implemented Google AdSense on our website, which uses advertising cookies to enable Google and its partners to serve ads based on your prior visits to our website or other websites.
        </p>
        <p>
          You may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Ads Settings</a>. Alternatively, you can opt out of a third-party vendor's use of cookies for personalized advertising by visiting <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">www.aboutads.info</a>.
        </p>

        <h2>5. Other Third-Party Cookies</h2>
        <p>
          We use cookies primarily for analytics and necessary site functionality. You can manage your cookie preferences using the consent banner on our website.
        </p>
      </div>
    </div>
  );
}
