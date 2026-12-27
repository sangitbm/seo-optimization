import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { tools } from "@/lib/tools-data";

const HERO_ALT =
  "Examples from the tools: a search result preview, an XML sitemap, a QR code and robots.txt rules";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b">
      {/* Fine grid, like graph paper */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32 xl:flex xl:items-center xl:justify-between xl:gap-8">
        <div className="max-w-3xl xl:flex-1">
          <p className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
            Free · No sign-up · Runs in your browser
          </p>

          <h1 className="mb-6 text-5xl font-bold leading-[1.02] sm:text-6xl lg:text-7xl">
            SEO tools that do <span className="text-brand">one job well</span>.
          </h1>

          <p className="mb-10 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Meta tags, schema markup, sitemaps, robots.txt, redirects, QR codes and more. Everything
            you type stays on your device.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              nativeButton={false}
              className="h-12 gap-2 px-6 text-base"
              render={
                <Link href="/#tools">
                  Browse the tools
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
            <Button
              variant="outline"
              size="lg"
              nativeButton={false}
              className="h-12 px-6 text-base"
              render={<Link href="/blog/free-seo-tools-guide">How to use them</Link>}
            />
          </div>

          <dl className="mt-14 flex flex-wrap gap-x-10 gap-y-4 border-t pt-6">
            {[
              { value: String(tools.length), label: "free tools" },
              { value: "0", label: "accounts needed" },
              { value: "0", label: "data sent to a server" },
            ].map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-2">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-display text-3xl font-bold">{stat.value}</dd>
                <dd className="text-sm text-muted-foreground">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Wide screens only. Images are lazy, so phones and tablets, where
            this is hidden, don't download them. */}
        <div className="hidden w-[480px] shrink-0 xl:block">
          {(["light", "dark"] as const).map((theme) => (
            <Image
              key={theme}
              src={`/images/hero/hero-tools-${theme}.webp`}
              alt={HERO_ALT}
              width={1300}
              height={1400}
              sizes="480px"
              className={theme === "light" ? "h-auto w-full dark:hidden" : "hidden h-auto w-full dark:block"}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
