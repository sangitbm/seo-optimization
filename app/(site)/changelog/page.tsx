import Link from "next/link";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Changelog: What's New",
  description: "Every update to SEO Utilities: new tools, fixes and guides, newest first.",
  slug: "changelog",
});

// Add new entries at the top. Keep them factual and dated.
const ENTRIES: { date: string; label: string; items: React.ReactNode[] }[] = [
  {
    date: "2026-12-18",
    label: "18 December 2026",
    items: [
      <>New guide: <Link href="/blog/seo-optimization-guide">SEO optimization, step by step</Link>, including how Google&apos;s AI Overviews and AI Mode use your pages.</>,
      <>New changelog page (this one), and the site&apos;s owner and social profiles can now be shown on the About page and in the footer.</>,
    ],
  },
  {
    date: "2026-12-17",
    label: "17 December 2026",
    items: [
      <>New design: easier to read, with clearer buttons and type.</>,
      <>Fixed wrong or broken output in 12 tools, including Wi-Fi QR codes with special characters in the password, quotes in meta tags, and hreflang codes like <code>en_US</code>.</>,
      <>The <Link href="/serp-simulator">SERP Simulator</Link> now measures real pixel width, the same way Google truncates titles.</>,
      <>The <Link href="/keyword-density-checker">Keyword Density Checker</Link>, <Link href="/word-counter">Word Counter</Link> and <Link href="/slug-generator">Slug Generator</Link> now work with Nepali and other languages.</>,
      <>Removed repetitive &ldquo;How to use&rdquo; posts; their links now go straight to each tool.</>,
      <>Security update to the latest Next.js and React.</>,
    ],
  },
  {
    date: "2026-12-05",
    label: "5 December 2026",
    items: [
      <><Link href="/social-profile-generator">Link in Bio</Link> QR codes now scan reliably, always open the public page, and can be downloaded as SVG for print.</>,
      <>The <Link href="/contact">contact form</Link> and newsletter signup now work.</>,
      <>New guide: <Link href="/blog/free-seo-tools-guide">how to use all 18 free SEO tools</Link>.</>,
      <>Better previews when the site is shared on social media, and SEO fixes across every page.</>,
    ],
  },
  {
    date: "2026-09-20",
    label: "20 September 2026",
    items: [<>More guidance, tips and FAQs on every tool page.</>],
  },
  {
    date: "2026-08-01",
    label: "August 2026",
    items: [
      <>See the <Link href="/blog/seo-utilities-august-2026-update">August 2026 update</Link> for everything added that month.</>,
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="mb-4 text-4xl font-bold">Changelog</h1>
      <p className="mb-12 text-lg text-muted-foreground">
        What&apos;s new and what&apos;s fixed, newest first.
      </p>
      <ol className="space-y-12 border-l pl-6">
        {ENTRIES.map((entry) => (
          <li key={entry.date} className="relative">
            <span className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand" aria-hidden="true" />
            <h2 className="mb-3 text-xl font-semibold">
              <time dateTime={entry.date}>{entry.label}</time>
            </h2>
            <ul className="prose prose-stone dark:prose-invert prose-a:text-brand max-w-none list-disc pl-5">
              {entry.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
