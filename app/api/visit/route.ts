import { after } from "next/server";
import { clientIp } from "@/lib/admin/rate-limit";
import { readPublicJson } from "@/lib/admin/public-endpoint";
import { cleanPath, recordVisit, sourceOf } from "@/lib/traffic/record";

/** Page views from <TrafficBeacon />, shown in /admin/traffic. */
export async function POST(request: Request) {
  const data = await readPublicJson(request, { bucket: "visit", limit: 60, windowMs: 60_000 });
  if (data instanceof Response) return data;

  const path = cleanPath(data.path);
  if (path && !path.startsWith("/admin")) {
    const host = (request.headers.get("host") ?? "").split(":")[0];
    const source = data.first === true ? sourceOf(data.referrer, host) : null;
    after(() =>
      recordVisit(request.headers, clientIp(request.headers), path, source).catch((e) =>
        console.error("[traffic] visit", e)
      )
    );
  }
  return new Response(null, { status: 204 });
}
