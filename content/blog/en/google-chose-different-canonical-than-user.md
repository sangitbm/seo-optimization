---
title: "Google Chose a Different Canonical Than User: How It Hit Our Homepage"
seoTitle: "Google Chose Different Canonical Than User: Causes, Fixes"
description: "Google indexed our old vercel.app address instead of our homepage. See how we found the cause in Search Console, what we fixed, and what didn't matter."
date: "2026-12-27"
author: "Sangit BM"
tags: ["SEO", "Technical SEO", "Canonical URLs", "Search Console"]
---

On 27 December 2026 I opened Search Console for this site and found that our own homepage wasn't on Google. The reason given was "Duplicate, Google chose different canonical than user". Not a great look for a website about SEO tools.

The status means Google found two or more URLs with the same content, and picked a different one from the one your canonical tag asks for. Your page isn't blocked or penalised. Google has decided that another address is the main copy, and it shows that one instead.

In our case the other address was our old one. This is how I found it, what we changed, and which parts of the report turned out to be noise.

## What Search Console showed

The site used to live at `seoopti.vercel.app`. On 18 December we moved it to `seopti.com`. The Page indexing report, last updated three days after the move, said this:

| Status | Pages |
| --- | --- |
| Indexed | 15 |
| Page with redirect | 16 |
| Discovered, currently not indexed | 12 |
| Duplicate, Google chose different canonical than user | 5 |
| Alternate page with proper canonical tag | 3 |
| Crawled, currently not indexed | 2 |
| Not found (404) | 1 |

39 pages not indexed looks bad until you open each row. The 16 redirects were old addresses doing their job. The 404 was a blog post that was never ours, probably left over from whoever owned the domain before us. One "alternate page" was a junk search URL. That's 18 of the 39 we could ignore.

The row with only five pages was the serious one, because the homepage was in it.

## How to see which canonical Google chose

The report lists the affected pages but doesn't tell you which URL won. For that you need URL Inspection:

1. Copy one of the affected URLs from the report.
2. Paste it into the search bar at the top of Search Console and press Enter.
3. Open the **Page indexing** section and scroll to the bottom.
4. Compare "User-declared canonical" with "Google-selected canonical".

Ours looked like this:

```text
User-declared canonical:    https://seopti.com/
Google-selected canonical:  https://seoopti.vercel.app/
```

Google had crawled the homepage on 25 December, a week after the move. The fetch worked, indexing was allowed, and our canonical tag was correct. It still preferred the old address.

Do this check before you change any code. The right fix depends on which URL is in that second line.

## Why Google ignores your canonical tag

A canonical tag is a hint. Google's documentation on [consolidating duplicate URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) puts redirects first as a signal, then `rel="canonical"`, with sitemaps the weakest of the three. When those disagree, or when Google has known one address for much longer, your tag can lose.

What the selected URL usually tells you:

- **An old domain or a hosting address** (`vercel.app`, `netlify.app`, a staging site): the same pages were public in two places. This was us.
- **The same page with or without `www`, or on `http`:** a redirect is missing.
- **A different page on your own site:** the two pages are too similar. Rewrite one or merge them.
- **A translated version of the page:** Google sees near-identical content for several regions. Its [troubleshooting guide](https://developers.google.com/search/docs/crawling-indexing/canonicalization-troubleshooting) recommends `hreflang` tags here, and our [Hreflang Generator](/hreflang-generator) writes them.
- **A site you don't own:** someone may have copied you, or your site may have been hacked. Check your page source for a canonical tag you didn't write.

Sometimes Google is right, too. If the URL it chose is the better page for searchers, change your canonical to match and move on.

## What we changed for the vercel.app duplicate

Adding a custom domain in Vercel doesn't switch the old address off. Both keep serving the same pages until you do something about it, and [Vercel's own guide](https://vercel.com/kb/guide/avoiding-duplicate-content-with-vercel-app-urls) recommends a permanent redirect that keeps each page's path.

In Next.js, that's one rule in `next.config.ts`:

```ts
async redirects() {
  return [
    {
      source: "/:path*",
      has: [{ type: "host", value: "your-project.vercel.app" }],
      destination: "https://yourdomain.com/:path*",
      permanent: true,
    },
  ];
}
```

The `:path*` part matters. It sends `/word-counter` on the old address to `/word-counter` on the new one. If you point everything at the homepage instead, Google can't match the old pages with their replacements. If you're on Apache or Nginx rather than Vercel, the [Redirect Generator](/redirect-generator) is a quick way to get the syntax for individual pages.

Then we made the weaker signals agree with the redirect:

- **Canonical tags** on every page use the full `https://seopti.com/...` address. The [Canonical URL Generator](/canonical-url-generator) does this if your CMS doesn't.
- **The sitemap** lists only the new URLs. Ours also claimed that 13 tool pages hadn't changed since early 2025, which was wrong, so we corrected the dates.
- **Internal links** go straight to the final address. Two of our blog posts still had six links to old `/en/` URLs that redirected.
- **Outside links we control** were updated. The website link on our GitHub repo pointed to a Vercel address that didn't even exist any more.

Last, I used **Request indexing** on the homepage and a few key pages. Once per page is enough. The confirmation message says that asking again won't change your place in the queue.

## Don't delete the old vercel.app address

This is the mistake I'd worry about most. Once you've moved, removing the old address from your Vercel project feels like tidying up. It also kills the redirect, and the redirect is your strongest signal.

It can get worse. In [this Vercel community thread](https://community.vercel.com/t/vercel-subdomain-reassignment-causing-google-search-console-canonical-url-conflict/36418), someone deleted their old project and says the `vercel.app` name then went to a different user, while Google was still treating it as the canonical for their site. Once someone else has the address, you can't redirect it.

Google says to keep redirects for [at least a year after a move](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes). It costs nothing, so I plan to leave ours in place for good.

## How long it takes to clear

For a medium-sized site, Google says a move can take a few weeks or more. It has to revisit the old and new URLs before it can swap them.

I can't show you a happy ending yet. As I write this, our homepage still has the Vercel address as its Google-selected canonical. The redirect is nine days old and the other fixes went live today. One good sign: `/meta-tag-generator` was on the "not indexed" list in the 21 December report, and it's indexed now.

I'll check again in mid-January and update this post with whatever I find, including if it hasn't worked.

## Common questions

### Is "Google chose different canonical than user" a penalty?

No. Google is choosing between copies of a page. The problem is that the address you want people to find doesn't appear in search, and the clicks are counted under the other one.

### Should I click "Validate fix"?

Use it once you've fixed the cause. Don't bother for "Page with redirect" if those redirects are meant to be there, because there's nothing to fix.

### Can I just block the old site in robots.txt?

Please don't. If Google can't crawl the old address, it can't see the redirect, and it may hold on to the old URL for longer.

If you're still working out what the tag itself does, start with [what a canonical URL is](/blog/what-is-canonical-url). If your affected pages are in the "Discovered" or "Crawled" rows instead, the [technical SEO guide](/blog/technical-seo-guide) is the better place to go next.
