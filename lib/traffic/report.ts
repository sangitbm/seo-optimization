import "server-only";
import { pipeline, type Command } from "./redis";
import { dayKey } from "./record";

export interface Count {
  name: string;
  count: number;
}

export interface TrafficReport {
  days: { day: string; views: number; visitors: number; crawls: number }[];
  views: number;
  /** Each person is counted once per day. */
  visitors: number;
  crawls: number;
  pages: Count[];
  countries: Count[];
  cities: Count[];
  sources: Count[];
  devices: Count[];
  bots: Count[];
  /** Crawls per page, for each bot. */
  crawledBy: Record<string, Count[]>;
  /** path → time (ms) Googlebot last fetched it */
  lastGoogle: Record<string, number>;
}

/** The last `count` days, oldest first, ending today. */
function lastDays(count: number): string[] {
  // Step back from noon UTC of today's date, so no time zone can skip a day
  const today = new Date(`${dayKey()}T12:00:00Z`).getTime();
  return Array.from({ length: count }, (_, i) =>
    new Date(today - (count - 1 - i) * 86_400_000).toISOString().slice(0, 10)
  );
}

function entries(value: unknown): [string, number][] {
  const list = Array.isArray(value) ? value : [];
  const out: [string, number][] = [];
  for (let i = 0; i + 1 < list.length; i += 2) out.push([String(list[i]), Number(list[i + 1])]);
  return out;
}

function sorted(map: Map<string, number>): Count[] {
  return [...map].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export async function getTrafficReport(range: number): Promise<TrafficReport> {
  const dates = lastDays(range);
  const results = await pipeline([
    ...dates.flatMap((d): Command[] => [
      ["HGETALL", `traffic:v:${d}`],
      ["PFCOUNT", `traffic:u:${d}`],
      ["HGETALL", `traffic:b:${d}`],
    ]),
    ["HGETALL", "traffic:last"],
  ]);

  const groups: Record<string, Map<string, number>> = {};
  const group = (id: string) => (groups[id] ??= new Map());
  const crawled = new Map<string, Map<string, number>>();
  const add = (map: Map<string, number>, name: string, n: number) => map.set(name, (map.get(name) ?? 0) + n);

  const days = dates.map((day, i) => {
    let views = 0;
    let crawls = 0;
    for (const [field, n] of entries(results[i * 3])) {
      if (field === "total") views = n;
      else add(group(field[0]), field.slice(2), n);
    }
    for (const [field, n] of entries(results[i * 3 + 2])) {
      const split = field.indexOf("|");
      const bot = field.slice(0, split);
      crawls += n;
      add(group("bots"), bot, n);
      if (!crawled.has(bot)) crawled.set(bot, new Map());
      add(crawled.get(bot)!, field.slice(split + 1), n);
    }
    return { day, views, visitors: Number(results[i * 3 + 1]) || 0, crawls };
  });

  const sum = (key: "views" | "visitors" | "crawls") => days.reduce((n, d) => n + d[key], 0);
  return {
    days,
    views: sum("views"),
    visitors: sum("visitors"),
    crawls: sum("crawls"),
    pages: sorted(group("p")),
    countries: sorted(group("c")),
    cities: sorted(group("t")),
    sources: sorted(group("r")),
    devices: sorted(group("d")),
    bots: sorted(group("bots")),
    crawledBy: Object.fromEntries([...crawled].map(([bot, map]) => [bot, sorted(map)])),
    lastGoogle: Object.fromEntries(entries(results[dates.length * 3])),
  };
}
