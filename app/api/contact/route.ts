import { NextResponse } from "next/server";
import { addMessage } from "@/lib/admin/inbox";
import { EMAIL_PATTERN, field, jsonError, readPublicJson, storeFailure } from "@/lib/admin/public-endpoint";
import { siteSettings } from "@/lib/site-settings";

/** Contact form submissions. Saved to the private data repo for /admin/messages. */
export async function POST(request: Request) {
  if (!siteSettings.contactForm.enabled) {
    return jsonError("The contact form is turned off.", 404);
  }

  const data = await readPublicJson(request, { bucket: "contact", limit: 5, windowMs: 10 * 60_000 });
  if (data instanceof Response) return data;

  // Honeypot filled in: pretend it worked, store nothing.
  if (field(data, "website", 500)) return NextResponse.json({ ok: true });

  const name = field(data, "name", 100);
  const email = field(data, "email", 254);
  const subject = field(data, "subject", 150);
  const message = field(data, "message", 5000);

  if (!name) return jsonError("Please enter your name (up to 100 characters).", 400);
  if (!email || !EMAIL_PATTERN.test(email)) return jsonError("Please enter a valid email address.", 400);
  if (subject === null) return jsonError("Subject is too long (up to 150 characters).", 400);
  if (!message) return jsonError("Please enter a message (up to 5,000 characters).", 400);

  try {
    await addMessage({ name, email, subject, message });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return storeFailure(e);
  }
}
