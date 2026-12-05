import { NextResponse } from "next/server";
import { addSubscriber } from "@/lib/admin/inbox";
import { EMAIL_PATTERN, field, jsonError, readPublicJson, storeFailure } from "@/lib/admin/public-endpoint";

const SOURCES = new Set(["footer", "popup"]);

/** Newsletter signups. Saved to the private data repo for /admin/subscribers. */
export async function POST(request: Request) {
  const data = await readPublicJson(request, { bucket: "subscribe", limit: 10, windowMs: 10 * 60_000 });
  if (data instanceof Response) return data;

  if (field(data, "website", 500)) return NextResponse.json({ ok: true });

  const email = field(data, "email", 254);
  if (!email || !EMAIL_PATTERN.test(email)) return jsonError("Please enter a valid email address.", 400);
  const sourceField = field(data, "source", 20) ?? "";
  const source = SOURCES.has(sourceField) ? sourceField : "other";

  try {
    // Same response whether or not the address was already on the list,
    // so the form can't be used to check who has subscribed.
    await addSubscriber(email, source);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return storeFailure(e);
  }
}
