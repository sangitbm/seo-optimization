---
title: "What Is a URL Slug? Examples, SEO Best Practices and Mistakes to Avoid"
seoTitle: "What Is a URL Slug? Examples and SEO Best Practices"
description: "A URL slug is the last part of a web address that names the page. See good and bad examples, how to write one for SEO, and how to change it safely."
date: "2026-12-27"
author: "SEO Utilities Team"
tags: ["SEO", "On-Page SEO", "URL Slug", "Beginner Guide"]
---

A URL slug is the part of a web address that names one specific page. It usually comes after the last slash. In this address, the slug is `leaking-tap-repair`:

```text
https://example.com/blog/leaking-tap-repair
```

A good slug is short, uses real words, and tells you what the page is about before you open it. It takes about ten seconds to write. Changing it later takes a lot longer, so it's worth getting right the first time.

## The parts of a URL

People often mix up the slug, the path and the URL. Using the same address:

| Part | Example | What it is |
| --- | --- | --- |
| Domain | `example.com` | Your website |
| Path | `/blog/leaking-tap-repair` | Everything after the domain |
| Subfolder | `/blog/` | The section the page sits in |
| Slug | `leaking-tap-repair` | The name of this one page |

Your homepage doesn't have a slug. Shopify uses a different word and calls it a "handle", but it's the same thing.

## Does a URL slug affect SEO?

A little, and less than many guides suggest. Google's [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) says keywords in the path have hardly any effect on ranking beyond showing up in breadcrumbs. Putting your keyword in the slug won't move a weak page to page one.

The slug still earns its place for other reasons:

- Words from your URL can appear above your title in Google's results, where people decide what to click.
- When someone pastes your bare link into a chat or an email, the slug is all the reader has to go on.
- You'll find pages faster in Search Console and Analytics when the addresses are readable.

So write the slug for people, include the main keyword because it describes the page, and spend the rest of your time on the content. Your title tag matters far more, and the [on-page SEO guide](/blog/on-page-seo-guide) covers that.

## URL slug examples: good and bad

| Page | Weak slug | Better slug |
| --- | --- | --- |
| How to fix a leaking tap | `post-4821` | `fix-leaking-tap` |
| Best coffee shops in London | `10-best-coffee-shops-in-london-2026-update` | `best-coffee-shops-london` |
| Women's running shoes | `Womens_Running_Shoes` | `womens-running-shoes` |
| Crème brûlée recipe | `cr%C3%A8me-br%C3%BBl%C3%A9e-recipe` | `creme-brulee-recipe` |
| Pricing | `our-pricing-page-final-v2` | `pricing` |

Look at the coffee shop example. The long version is what you get if you turn the full title into a slug without editing it. It locks in the number 10 and the year 2026, and both will be wrong the next time you update the list.

## How to write a URL slug for SEO

**Start with the page's main keyword.** If the page targets "fix leaking tap", then `fix-leaking-tap` is very likely your slug. You don't need the whole title.

**Use hyphens between words.** Google's [URL guidelines](https://developers.google.com/search/docs/crawling-indexing/url-structure) recommend hyphens and advise against underscores or running words together. Write `running-shoes`, not `running_shoes` or `runningshoes`.

**Keep it lowercase.** Google treats `/Apple` and `/apple` as two different URLs. If both load the same page, you've made a duplicate by accident.

**Leave out dates and numbers that will change.** A slug like `best-laptops` can be updated every year at the same address. With `best-laptops-2026`, you either start again next January or live with an old year in the link. Keep the year only when the page really is about that year.

**Cut small words if the meaning survives.** Dropping "a", "the" and "in" usually works. Don't force it, though. `what-is-seo` is clear, and `what-seo` isn't.

**Don't repeat the folder.** `/shoes/running` says the same as `/shoes/running-shoes-for-running`.

There's no official length limit to aim for. Google's guidelines only ask you to keep URLs simple. Three to five words is enough for most pages.

## What a slug generator gets right, and what you still need to check

Our free [Slug Generator](/slug-generator) lowercases your text, removes punctuation and accents, and adds the hyphens. These are real results from it:

| You type | You get |
| --- | --- |
| Crème Brûlée Recipe | `creme-brulee-recipe` |
| Terms & Conditions | `terms-conditions` |
| Don't Skip This: How to Fix a Leaking Tap in 5 Minutes! | `dont-skip-this-how-to-fix-a-leaking-tap-in-5-minutes` |
| C++ vs C# for Beginners | `c-vs-c-for-beginners` |

The first two are ready to use. The third is correct but far too long, so trim it to `fix-leaking-tap`.

The last one is a trap. Symbols get removed, so "C++" and "C#" both turn into "c", and the slug no longer makes sense. You'd want to write `cpp-vs-csharp` yourself. Any generator that strips symbols will do the same, so check titles with characters like `+`, `#`, `%` or `$` by hand.

## Slugs in other languages

You can use non-English words in a slug, and Google suggests using the language your readers search in. Two things are worth checking.

**Accented letters.** Our generator turns the German title "Gemüse richtig lagern" (storing vegetables properly) into `gemuse-richtig-lagern`. A German reader would expect `gemuese-richtig-lagern`, because "ü" is normally written as "ue" when the accent isn't available. If your language has a rule like that, fix the slug by hand.

**Other alphabets.** Browsers often encode non-Latin characters when a link is copied. The Russian title "Рецепт борща" (borscht recipe) makes a slug of 12 characters. Once encoded, it becomes 67 characters of `%D1%80` and similar. The link still works, but it looks like spam in a message.

If most of your visitors arrive through shared links, a version in Latin letters such as `retsept-borshcha` is easier to read. If they come from Google searches in their own alphabet, the original script is a fair choice. Pick one style and use it across the site.

## How to change a URL slug without losing traffic

Changing a slug creates a new address. The old one stops working, and so does every link and bookmark that points to it. If a page already gets visitors, leave a slightly imperfect slug alone.

When you do need to change one:

1. Edit the slug. In WordPress it's in the Permalink setting of the post editor. In Shopify, choose "Edit website SEO" in the search engine listing section.
2. Add a permanent (301) redirect from the old address to the new one. Shopify shows a "Create a URL redirect" checkbox when you change a handle, so keep it ticked. For Apache or Nginx, the [Redirect Generator](/redirect-generator) writes the rule.
3. Update links to the page in your menus and posts so they go straight to the new address.
4. Check that your sitemap lists the new URL and not the old one.
5. Open the old address in a private window. You should land on the new page.

Use a permanent redirect here, not a temporary one. Google [treats a 301 as a signal](https://developers.google.com/search/docs/crawling-indexing/301-redirects) that the new address should replace the old one in search results. With a 302, the old address usually stays.

## Common questions about URL slugs

### Is a slug the same as a URL?

No. The URL is the full address, including `https://` and the domain. The slug is only the piece that names the page.

### Should the slug match the page title?

It should cover the same topic, but it doesn't need the same words. Titles can be longer and can change over time. The slug should be shorter and stay put.

### Can two pages have the same slug?

Only if they're in different folders, such as `/shoes/sale` and `/bags/sale`. Within one folder, each slug has to be unique. WordPress adds a number like `-2` when you reuse one, which is a sign that you may already have a page on that topic.

### Should I fix the bad slugs on my old pages?

Only when the slug is misleading or the page gets no traffic. The ranking gain from a prettier slug is tiny, and every change needs a redirect. Use the good format on new pages instead.

Before you publish your next page, read its slug on its own, without the title. If you can tell what the page is about, it's done.
