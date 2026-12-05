import Link from "next/link";
import { CheckCircle2, CircleAlert, FileText, Inbox, Users, Wrench } from "lucide-react";
import { getSetupStatus } from "@/lib/admin/config";
import { getManagedTools, listPosts } from "@/lib/admin/content";
import { listMessages, listSubscribers } from "@/lib/admin/inbox";
import { load } from "@/lib/admin/load";
import { PageHeader } from "@/components/admin/page-header";

export const metadata = { title: "Overview" };

function StatCard({
  href,
  icon: Icon,
  label,
  value,
  detail,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl border bg-background p-5 transition-colors hover:border-primary/40"
    >
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="h-4 w-4" />
        {label}
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
    </Link>
  );
}

function SetupItem({ done, children }: { done: boolean; children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5 text-sm">
      {done ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" aria-label="Done" />
      ) : (
        <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-label="To do" />
      )}
      <span className={done ? "text-muted-foreground" : ""}>{children}</span>
    </li>
  );
}

export default async function OverviewPage() {
  const status = getSetupStatus();
  const [posts, tools, messages, subscribers] = await Promise.all([
    load(listPosts),
    load(getManagedTools),
    load(listMessages),
    load(listSubscribers),
  ]);

  const published = posts.data?.filter((p) => !p.draft).length ?? 0;
  const drafts = posts.data?.filter((p) => p.draft).length ?? 0;
  const visible = tools.data?.tools.filter((t) => !t.hidden).length ?? 0;
  const hidden = tools.data?.tools.filter((t) => t.hidden).length ?? 0;
  const unread = messages.data?.filter((m) => !m.read).length ?? 0;
  const setupDone =
    status.passwordSet && status.contentStore !== "unconfigured" && status.dataStore !== "unconfigured";

  return (
    <>
      <PageHeader
        title="Overview"
        description="Manage your blog, tools, site settings and the people who contact you."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          href="/admin/posts"
          icon={FileText}
          label="Blog posts"
          value={posts.data ? String(published) : "–"}
          detail={posts.data ? `published · ${drafts} draft${drafts === 1 ? "" : "s"}` : "Not available"}
        />
        <StatCard
          href="/admin/tools"
          icon={Wrench}
          label="Tools"
          value={tools.data ? String(visible) : "–"}
          detail={tools.data ? `visible · ${hidden} hidden` : "Not available"}
        />
        <StatCard
          href="/admin/messages"
          icon={Inbox}
          label="Messages"
          value={messages.data ? String(unread) : "–"}
          detail={messages.data ? `unread · ${messages.data.length} total` : "Not set up"}
        />
        <StatCard
          href="/admin/subscribers"
          icon={Users}
          label="Subscribers"
          value={subscribers.data ? String(subscribers.data.length) : "–"}
          detail={subscribers.data ? "newsletter signups" : "Not set up"}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="rounded-xl border bg-background p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Recent messages</h2>
            <Link href="/admin/messages" className="text-sm text-primary hover:underline">
              View all
            </Link>
          </div>
          {messages.error ? (
            <p className="text-sm text-muted-foreground">{messages.error}</p>
          ) : messages.data && messages.data.length > 0 ? (
            <ul className="divide-y">
              {messages.data.slice(0, 5).map((m) => (
                <li key={m.id} className="flex items-start gap-3 py-3">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${m.read ? "bg-transparent" : "bg-primary"}`}
                    aria-label={m.read ? undefined : "Unread"}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {m.subject || "(no subject)"}{" "}
                      <span className="font-normal text-muted-foreground">— {m.name}</span>
                    </p>
                    <p className="truncate text-sm text-muted-foreground">{m.message}</p>
                  </div>
                  <time className="shrink-0 text-xs text-muted-foreground" dateTime={m.createdAt}>
                    {new Date(m.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No messages yet.</p>
          )}
        </section>

        <section className="rounded-xl border bg-background p-5 lg:col-span-2">
          <h2 className="mb-1 font-semibold">{setupDone ? "Setup complete" : "Finish setting up"}</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Settings live in Vercel → Project → Settings → Environment Variables.
          </p>
          <ul className="space-y-3">
            <SetupItem done={status.passwordSet}>
              <code>ADMIN_PASSWORD</code> is set
            </SetupItem>
            <SetupItem done={status.contentStore !== "unconfigured"}>
              {status.contentStore === "github" ? (
                <>Changes commit to <code>{status.siteRepo}</code></>
              ) : status.contentStore === "local" ? (
                <>Changes save to local files (add <code>GITHUB_TOKEN</code> in production)</>
              ) : (
                <>Add <code>GITHUB_TOKEN</code> so changes can be saved</>
              )}
            </SetupItem>
            <SetupItem done={status.dataStore !== "unconfigured" && !status.dataRepoIsSiteRepo}>
              {status.dataRepoIsSiteRepo ? (
                <>
                  <code>GITHUB_DATA_REPO</code> must be a separate <strong>private</strong> repo, not the site repo
                </>
              ) : status.dataStore === "github" ? (
                <>Messages and subscribers save to <code>{status.dataRepo}</code></>
              ) : status.dataStore === "local" ? (
                <>Messages save to <code>.data/</code> (add <code>GITHUB_DATA_REPO</code> in production)</>
              ) : (
                <>
                  Add <code>GITHUB_DATA_REPO</code> (a private repo) to collect messages and subscribers
                </>
              )}
            </SetupItem>
            <SetupItem done={status.sessionSecretSet}>
              Optional: <code>ADMIN_SESSION_SECRET</code> for login cookies
            </SetupItem>
          </ul>
        </section>
      </div>
    </>
  );
}
