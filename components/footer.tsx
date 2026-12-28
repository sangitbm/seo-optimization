import { Search } from "lucide-react";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { getTools } from "@/lib/live-tools";
import { categories, toolsInCategory } from "@/lib/tools-data";
import { siteSettings, socialProfiles } from "@/lib/site-settings";
import { NewsletterSignup } from "@/components/newsletter-signup";

export async function Footer() {
  const tools = await getTools();
  return (
    <footer className="border-t border-border/40 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Search className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold">
                SEO<span className="text-brand">Utilities</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Free online SEO tools for developers and marketers. No sign-up
              required — just open and use.
            </p>
          </div>

          {/* Tool Categories */}
          {categories.map((cat) => (
            <div key={cat}>
              <h3 className="mb-3 text-sm font-semibold">{cat}</h3>
              <ul className="space-y-2">
                {toolsInCategory(tools, cat).map((tool) => (
                  <li key={tool.slug}>
                    <Link
                      href={`/${tool.slug}`}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {siteSettings.newsletter.footerSignup && (
          <>
            <Separator className="my-8" />
            <NewsletterSignup />
          </>
        )}

        <Separator className="my-8" />

        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {siteSettings.siteName}. All rights reserved.
          </p>
          <div className="flex gap-6 flex-wrap justify-center">
            <Link
              href="/about"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              About
            </Link>
            <Link
              href="/contact"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Contact
            </Link>
            <Link
              href="/changelog"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Changelog
            </Link>
            <Link
              href="/privacy"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Terms of Service
            </Link>
          </div>
        </div>
        {socialProfiles().length > 0 && (
          <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 sm:justify-end" aria-label="Follow us">
            {socialProfiles().map(({ network, url }) => (
              <li key={network}>
                <a
                  href={url}
                  rel="me noopener noreferrer"
                  target="_blank"
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {{ x: "X", facebook: "Facebook", linkedin: "LinkedIn", youtube: "YouTube", instagram: "Instagram", github: "GitHub" }[network]}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  );
}
