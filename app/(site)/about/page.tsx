import { createMetadata } from "@/lib/metadata";
import { siteSettings } from "@/lib/site-settings";

export const metadata = createMetadata({
  title: "About Us",
  description: "Learn more about SEO Utilities and our mission to provide free, private SEO tools.",
  slug: "about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="prose prose-stone prose-a:text-brand dark:prose-invert max-w-none">
        <h1 className="mb-6 text-4xl font-bold tracking-tight">About SEO Utilities</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Welcome to SEO Utilities. Our mission is to provide developers, marketers, and SEO professionals with high-quality, free tools to optimize their websites.
        </p>

        <h2>Our Mission</h2>
        <p>
          We believe that essential SEO tools should be accessible to everyone without paywalls, sign-ups, or invasive tracking. Our tools run completely in your browser, meaning your data never touches our servers.
        </p>

        {siteSettings.owner.name.trim() && (
          <>
            <h2>Who&apos;s behind {siteSettings.siteName}</h2>
            <p>
              {siteSettings.siteName} is built and maintained by <strong>{siteSettings.owner.name}</strong>.
              {siteSettings.owner.bio.trim() && <> {siteSettings.owner.bio}</>}
            </p>
          </>
        )}

        <h2>Our Tools</h2>
        <ul>
          <li><strong>Meta Tag Generator:</strong> Create perfect HTML meta tags for SEO and social sharing.</li>
          <li><strong>Schema Markup Generator:</strong> Add structured data to help Google understand your content.</li>
          <li><strong>Sitemap & Robots.txt:</strong> Essential technical SEO files generated instantly.</li>
          <li><strong>And many more...</strong> All built with modern web technologies.</li>
        </ul>

        <h2>Privacy First</h2>
        <p>
          Every tool on this site runs in your web browser, so the content you paste into a tool isn't sent to our servers, and we never sell your data. We only keep what you send us on purpose, like a contact form message or a newsletter signup.
        </p>

        <h2>Contact Us</h2>
        <p>
          Have questions, suggestions, or need help? We'd love to hear from you. You can reach us through our <a href="/contact">contact page</a>{siteSettings.contactEmail ? <> or by email at <strong>{siteSettings.contactEmail}</strong></> : null}, and we'll get back to you as soon as possible.
        </p>
      </div>
    </div>
  );
}
