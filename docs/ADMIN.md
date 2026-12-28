# Admin dashboard

A password-protected dashboard at **`/admin`** for running the site without
editing code.

| Section | What you can do |
| --- | --- |
| **Overview** | Counts of posts, tools, unread messages and subscribers; setup checklist |
| **Traffic** | Visitors by country and city, most viewed pages, where visitors come from, and which pages Google and other bots crawl |
| **Homepage images** | Pictures beside the homepage headline: upload, replace, reorder, remove, and set how fast they slide. Saved in `content/hero.json` and `public/images/hero/` |
| **Blog posts** | Write, edit, preview, publish/unpublish (drafts), rename and delete posts |
| **Tools** | Show/hide tools, mark them popular, edit names, descriptions and keywords |
| **Site settings** | Site name, homepage title and description, contact email and form, newsletter signup and popup, announcement bar, Google Analytics ID, AdSense |
| **Messages** | Read contact form messages, reply by email, mark read/unread, delete |
| **Subscribers** | See newsletter signups, search, export CSV, copy all, remove |

## How saving works

Except for traffic counts (see below), there is no database. The dashboard saves through the GitHub API:

- **Posts, tools and settings** are files in this repo (`content/blog/en/*.md`,
  `content/tools.json`, `content/settings.json`). Saving makes a commit on
  `main`, and Vercel redeploys automatically, so **changes go live in about a
  minute**. Every change is in the git history and can be undone there.
- **Contact messages and subscribers** contain people's email addresses, so
  they go to a **separate private repo** (`messages/YYYY-MM.json`,
  `subscribers.json`), never to this public one. The dashboard refuses to use
  the site repo for them. These saves don't trigger a deploy.

If someone else changes a file while you have it open (for example, you edit
in two tabs), saving shows a "changed since you opened it" message instead of
overwriting. Reload and save again.

## One-time setup

### 1. Create the private data repo

On GitHub, create a new repository, for example `seo-optimization-data`:

- Visibility: **Private**
- Tick **Add a README file** (the repo needs a `main` branch)

### 2. Create a GitHub token

Go to **GitHub → Settings → Developer settings → Personal access tokens →
Fine-grained tokens → Generate new token**:

- **Repository access:** Only select repositories → `seo-optimization` and
  `seo-optimization-data`
- **Permissions → Repository permissions → Contents:** Read and write
- Set an expiration you'll remember; when it expires, saving stops working
  until you create a new token and update `GITHUB_TOKEN` in Vercel.

### 3. Add environment variables in Vercel

**Vercel → your project → Settings → Environment Variables** (Production):

| Name | Value |
| --- | --- |
| `ADMIN_PASSWORD` | A long password only you know |
| `ADMIN_SESSION_SECRET` | Optional: a long random string (e.g. from `openssl rand -hex 32`) |
| `GITHUB_TOKEN` | The token from step 2 |
| `GITHUB_REPO` | `sangitbm/seo-optimization` |
| `GITHUB_BRANCH` | `main` |
| `GITHUB_DATA_REPO` | `sangitbm/seo-optimization-data` |
| `NEXT_PUBLIC_SITE_URL` | Optional: your own domain, e.g. `https://seopti.com` |

Then **redeploy** (Deployments → ⋯ → Redeploy) so the variables take effect.

### 4. Traffic page (optional)

The Traffic page needs a small Redis database. The free plan is enough for a
site this size.

1. **Vercel → your project → Storage → Create Database → Redis**, choose the
   free plan and connect it to this project (Production). This adds `REDIS_URL`
   by itself. Upstash works too (`KV_REST_API_URL` and `KV_REST_API_TOKEN`).
2. **Redeploy.** Counting starts from then; older visits can't be recovered.

Good to know:

- People are counted by a small script on each page (`/api/visit`), so visitors
  without JavaScript are missed. Bots are recognised by the name they give in
  `proxy.ts`. A bot can lie about its name.
- Old addresses that redirect are not counted, because the redirect happens
  first.
- Browsers where you have opened `/admin` are not counted.
- Only daily totals are saved, for about 90 days. No IP addresses are stored.
- Days start at midnight in `TRAFFIC_TIME_ZONE` (default `Asia/Kathmandu`).

### 5. Log in

Open `/admin` on your site (for example `https://seopti.com/admin`). The Overview page shows a checklist;
every item should be green.

## Security notes

- The login cookie is signed, `httpOnly`, `Secure`, `SameSite=Strict`, limited
  to `/admin`, and lasts 7 days. Changing `ADMIN_PASSWORD` (or
  `ADMIN_SESSION_SECRET`) signs out every device.
- Every admin page and every save checks the session on the server;
  `proxy.ts` only redirects early.
- Login attempts and the public forms are rate-limited per IP (best effort:
  each server instance counts separately). The forms also have a hidden
  honeypot field for bots and only accept requests from this site.
- `/admin` and `/api/` are excluded in `robots.txt`, and admin pages are
  `noindex`. Analytics, ads and the cookie banner never load on admin pages.
- The GitHub token is only used on the server and never sent to the browser.

## Local development

Without `GITHUB_TOKEN`, `npm run dev` saves straight to the files in your
checkout, and keeps messages and subscribers in `.data/` (git-ignored):

```bash
ADMIN_PASSWORD=dev-password npm run dev
# then open http://localhost:3000/admin
```

`GITHUB_API_URL` can point the dashboard at GitHub Enterprise.

## Where things live in the code

```
app/admin/login/          Login page
app/admin/(dashboard)/    Dashboard pages (layout checks the session)
app/admin/actions.ts      Server Actions: every save, with validation
app/api/contact/          Public contact form endpoint
app/api/subscribe/        Public newsletter endpoint
app/api/visit/            Counts page views for the Traffic page
proxy.ts                  Redirects logged-out visitors to /admin/login; counts crawlers
lib/traffic/              Traffic counting and reports (Redis)
lib/admin/                Auth, storage (GitHub / local), content and inbox helpers
content/settings.json     Site settings (edited from the dashboard)
content/tools.json        Tool overrides (edited from the dashboard)
```

Saving in Tools takes effect in a few seconds: the site reads
`content/tools.json` live (`lib/live-tools.ts`), and `vercel.json` skips the
deployment when only that file changed. Everything else goes live with a
deployment, in about 40 seconds.

Hidden tools redirect to the homepage (temporary redirect) and are left out of
menus, search and the sitemap.
