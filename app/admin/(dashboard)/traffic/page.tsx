import Link from "next/link";
import { DailyChart } from "@/components/admin/daily-chart";
import { PieChart, type Slice, type SliceColor } from "@/components/admin/pie-chart";
import { LoadError, PageHeader } from "@/components/admin/page-header";
import { load } from "@/lib/admin/load";
import { SITE_URL } from "@/lib/site-url";
import { botGroup } from "@/lib/traffic/bots";
import { TIME_ZONE } from "@/lib/traffic/record";
import { trafficConfigured } from "@/lib/traffic/redis";
import { getTrafficReport, type Count } from "@/lib/traffic/report";
import { cn } from "@/lib/utils";

export const metadata = { title: "Traffic" };

const RANGES = [
  { days: 1, label: "Today" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

function countryName(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return "Unknown";
  try {
    return countryNames.of(code) ?? code;
  } catch {
    return code;
  }
}

const number = (n: number) => n.toLocaleString("en");

/**
 * Turns counts into pie slices. Names in `fixed` always get the same color;
 * the biggest of the rest take the free ones, and whatever is left is "Other".
 */
function toSlices(items: Count[], fixed: string[]): Slice[] {
  const free = ([1, 2, 3, 4] as SliceColor[]).slice(fixed.length);
  const slices: Slice[] = [];
  let other = 0;
  for (const { name, count } of items) {
    const color = fixed.includes(name) ? ((fixed.indexOf(name) + 1) as SliceColor) : free.shift();
    if (color && name !== "Other") slices.push({ name, count, color });
    else other += count;
  }
  return other ? [...slices, { name: "Other", count: other, color: 5 }] : slices;
}

/** Addresses in the live sitemap, to spot pages Google hasn't visited. */
async function sitemapPaths(): Promise<string[]> {
  try {
    const res = await fetch(`${SITE_URL}/sitemap.xml`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    return [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  } catch {
    return [];
  }
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-xl border bg-background p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 truncate text-3xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}

function Panel({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-xl border bg-background p-5">
      <h3 className="font-semibold">{title}</h3>
      {note && <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Ranked list with a bar behind each row showing its share of the largest. */
function Ranking({
  items,
  empty,
  limit = 10,
  format = (s) => s,
  detail,
  link,
}: {
  items: Count[];
  empty: string;
  limit?: number;
  format?: (name: string) => string;
  detail?: (name: string) => string;
  link?: boolean;
}) {
  if (items.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  const max = items[0].count;
  const row = ({ name, count }: Count) => (
    <li key={name} className="relative flex items-center gap-3 rounded px-2 py-1.5 text-sm">
      <span className="absolute inset-y-0.5 left-0 rounded bg-brand/15" style={{ width: `${(count / max) * 100}%` }} aria-hidden />
      <span className="relative min-w-0 flex-1 truncate" title={format(name)}>
        {link && name.startsWith("/") ? (
          <a href={name} target="_blank" rel="noopener noreferrer" className="hover:underline">
            {name === "/" ? "/ (homepage)" : name}
          </a>
        ) : (
          format(name)
        )}
      </span>
      {detail && <span className="relative shrink-0 text-xs text-muted-foreground">{detail(name)}</span>}
      <span className="relative shrink-0 font-medium tabular-nums">{number(count)}</span>
    </li>
  );
  return (
    <>
      <ol className="space-y-0.5">{items.slice(0, limit).map(row)}</ol>
      {items.length > limit && (
        <details className="mt-1">
          <summary className="cursor-pointer px-2 py-1 text-sm text-muted-foreground hover:text-foreground">
            Show {number(items.length - limit)} more
          </summary>
          <ol className="space-y-0.5">{items.slice(limit).map(row)}</ol>
        </details>
      )}
    </>
  );
}

function SetupNeeded() {
  return (
    <div className="rounded-xl border bg-background p-6">
      <h2 className="font-semibold">Connect a database to start counting</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Visits need somewhere to be saved. The free plan is enough for this site.
      </p>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm">
        <li>In Vercel, open this project and go to <strong>Storage</strong>.</li>
        <li>Choose <strong>Create Database</strong>, then <strong>Redis</strong> (Upstash works too).</li>
        <li>Pick the free plan and connect it to this project.</li>
        <li>Go to <strong>Deployments</strong> and redeploy the latest one.</li>
      </ol>
      <p className="mt-4 text-sm text-muted-foreground">
        Counting starts after that. Earlier visits can&apos;t be recovered.
      </p>
    </div>
  );
}

export default async function TrafficPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string; bot?: string }>;
}) {
  const params = await searchParams;
  const range = RANGES.find((r) => String(r.days) === params.days)?.days ?? 7;
  const configured = trafficConfigured();
  const [{ data, error }, week, paths] = await Promise.all([
    load(async () => (configured ? getTrafficReport(range) : null)),
    // "Today" is a single bar, so its charts show the week around it
    load(async () => (configured && range === 1 ? getTrafficReport(7) : null)),
    configured ? sitemapPaths() : [],
  ]);

  const header = (
    <PageHeader
      title="Traffic"
      description="Who visits your site, and which pages Google and other bots crawl."
      actions={
        data && (
          <nav aria-label="Period" className="flex rounded-lg border bg-background p-0.5">
            {RANGES.map((r) => (
              <Link
                key={r.days}
                href={`/admin/traffic?days=${r.days}`}
                aria-current={r.days === range ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-1 text-sm font-medium",
                  r.days === range ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {r.label}
              </Link>
            ))}
          </nav>
        )
      }
    />
  );

  if (error) return <>{header}<LoadError message={`${error} The traffic database may be paused or disconnected.`} /></>;
  if (!data) return <>{header}<SetupNeeded /></>;

  const bot = params.bot && data.crawledBy[params.bot] ? params.bot : data.crawledBy.Googlebot ? "Googlebot" : data.bots[0]?.name;
  const google = data.crawledBy.Googlebot ?? [];
  const googleCount = google.reduce((n, p) => n + p.count, 0);
  const lastCrawl = (path: string) =>
    data.lastGoogle[path]
      ? new Date(data.lastGoogle[path]).toLocaleDateString("en-GB", { timeZone: TIME_ZONE, day: "numeric", month: "short" })
      : "";
  const neverCrawled = paths.filter((p) => !data.lastGoogle[p]);
  const topCountry = data.countries[0];
  const chartDays = week.data?.days ?? data.days;
  const chartNote = range === 1 ? "Last 7 days" : undefined;
  const botTypes = new Map<string, number>();
  for (const { name, count } of data.bots) {
    // Ads crawlers are rare, so they share "Other"
    const group = botGroup(name) === "Ads" ? "Other" : botGroup(name);
    botTypes.set(group, (botTypes.get(group) ?? 0) + count);
  }

  return (
    <>
      {header}

      <h2 className="mb-3 text-lg font-semibold">People</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Page views" value={number(data.views)} detail="pages opened by people" />
        <Stat label="Visitors" value={number(data.visitors)} detail={range === 1 ? "different people, approximate" : "each person counted once per day, approximate"} />
        <Stat
          label="Top country"
          value={topCountry ? countryName(topCountry.name) : "–"}
          detail={topCountry && data.views ? `${Math.round((topCountry.count / data.views) * 100)}% of page views` : "No visits yet"}
        />
      </div>

      <div className="mt-4">
        <Panel title="Page views per day" note={chartNote}>
          <DailyChart data={chartDays.map((d) => ({ day: d.day, value: d.views }))} unit="page views" />
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Where visitors came from" note="Counted once, when they arrive">
          <PieChart
            slices={toSlices(data.sources, ["Google", "Direct / unknown"])}
            unit="arrivals"
            empty="No visits in this period."
          />
          {data.sources.length > 4 && (
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Show every source</summary>
              <div className="mt-2">
                <Ranking items={data.sources} limit={20} empty="" />
              </div>
            </details>
          )}
        </Panel>
        <Panel title="Devices" note="By page views">
          <PieChart
            slices={toSlices(data.devices, ["Computer", "Phone", "Tablet"])}
            unit="page views"
            empty="No visits in this period."
          />
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Countries" note="By page views">
          <Ranking items={data.countries} format={countryName} empty="No visits in this period." />
        </Panel>
        <Panel title="Cities" note="By page views. Based on internet address, so it can be off.">
          <Ranking
            items={data.cities}
            format={(name) => name.replace(/, ([A-Z]{2})$/, (_, code) => `, ${countryName(code)}`)}
            empty="No visits in this period."
          />
        </Panel>
      </div>
      <div className="mt-4">
        <Panel title="Most viewed pages">
          <Ranking items={data.pages} link empty="No visits in this period." />
        </Panel>
      </div>

      <h2 className="mb-3 mt-10 text-lg font-semibold">Crawlers</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Pages crawled" value={number(data.crawls)} detail="by all bots together" />
        <Stat label="Crawled by Google" value={number(googleCount)} detail={`${number(google.length)} different pages`} />
        <Stat
          label="Not crawled by Google yet"
          value={paths.length ? number(neverCrawled.length) : "–"}
          detail={paths.length ? `of ${number(paths.length)} pages in your sitemap` : "Couldn't read the sitemap"}
        />
      </div>

      <div className="mt-4">
        <Panel title="Pages crawled per day" note={chartNote}>
          <DailyChart data={chartDays.map((d) => ({ day: d.day, value: d.crawls }))} unit="pages crawled" />
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Most crawled pages" note={bot === "Googlebot" ? "The date is Google's latest visit" : undefined}>
          {data.bots.length > 0 && (
            <nav aria-label="Bot" className="mb-3 flex flex-wrap gap-1.5">
              {data.bots.map(({ name }) => (
                <Link
                  key={name}
                  href={`/admin/traffic?days=${range}&bot=${encodeURIComponent(name)}`}
                  scroll={false}
                  aria-current={name === bot ? "true" : undefined}
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-xs font-medium",
                    name === bot ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {name}
                </Link>
              ))}
            </nav>
          )}
          <Ranking
            items={(bot && data.crawledBy[bot]) || []}
            link
            detail={bot === "Googlebot" ? lastCrawl : undefined}
            empty="No crawlers in this period."
          />
        </Panel>
        <div className="grid content-start gap-4">
          <Panel title="Types of bots">
            <PieChart
              slices={toSlices(
                [...botTypes].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
                ["Search", "AI", "SEO tools", "Social"]
              )}
              unit="crawls"
              empty="No crawlers in this period."
            />
          </Panel>
          <Panel title="Which bots" note="Bots name themselves, so a few may be pretending">
            <Ranking items={data.bots} limit={8} detail={botGroup} empty="No crawlers in this period." />
          </Panel>
          {neverCrawled.length > 0 && (
            <Panel title="Not crawled by Google yet" note="Since counting started. Google may have visited before that.">
              <ul className="space-y-1 text-sm">
                {neverCrawled.slice(0, 10).map((p) => (
                  <li key={p} className="truncate px-2">{p}</li>
                ))}
              </ul>
              {neverCrawled.length > 10 && (
                <details className="mt-1 text-sm">
                  <summary className="cursor-pointer px-2 py-1 text-muted-foreground hover:text-foreground">
                    Show {neverCrawled.length - 10} more
                  </summary>
                  <ul className="space-y-1">
                    {neverCrawled.slice(10).map((p) => (
                      <li key={p} className="truncate px-2">{p}</li>
                    ))}
                  </ul>
                </details>
              )}
            </Panel>
          )}
        </div>
      </div>

      <details className="mt-6 rounded-xl border bg-background p-5 text-sm">
        <summary className="cursor-pointer font-semibold">Daily numbers</summary>
        <table className="mt-3 w-full text-left tabular-nums">
          <thead className="text-muted-foreground">
            <tr>{["Day", "Page views", "Visitors", "Pages crawled"].map((h) => <th key={h} className="py-1 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {[...data.days].reverse().map((d) => (
              <tr key={d.day} className="border-t">
                <td className="py-1">{d.day}</td>
                <td>{number(d.views)}</td>
                <td>{number(d.visitors)}</td>
                <td>{number(d.crawls)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <p className="mt-4 text-xs text-muted-foreground">
        Your own visits aren&apos;t counted from browsers where you&apos;ve opened this dashboard. Days follow {TIME_ZONE.replace("_", " ")} time.
      </p>
    </>
  );
}
