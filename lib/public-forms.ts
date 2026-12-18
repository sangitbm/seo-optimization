/** Client helpers for the public contact and newsletter forms. */

export interface FormResult {
  ok: boolean;
  error?: string;
  /** HTTP status; 0 for a network error. 5xx means the server could not save it. */
  status?: number;
}

async function post(url: string, body: Record<string, string>): Promise<FormResult> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      return { ok: false, status: res.status, error: data.error || "Something went wrong. Please try again." };
    }
    return { ok: true, status: res.status };
  } catch {
    return { ok: false, status: 0, error: "Network error. Please check your connection and try again." };
  }
}

/** `website` is a honeypot field: real visitors leave it empty. */
export function subscribe(email: string, source: string, website = "") {
  return post("/api/subscribe", { email, source, website });
}

export function sendContactMessage(fields: {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}) {
  return post("/api/contact", { ...fields, website: fields.website ?? "" });
}
