"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { subscribe } from "@/lib/public-forms";

/** Compact newsletter form shown in the footer (toggle in /admin/settings). */
export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus("sending");
    const result = await subscribe(email, "footer", website);
    if (result.ok) {
      setStatus("done");
      setEmail("");
    } else {
      setStatus("error");
      setError(result.error ?? "");
    }
  }

  if (status === "done") {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        Thanks for subscribing! We&apos;ll be in touch.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md space-y-2">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Mail className="h-4 w-4" aria-hidden="true" />
        Get new tools and SEO tips by email
      </p>
      <div className="flex gap-2">
        <label htmlFor="footer-newsletter-email" className="sr-only">
          Email address
        </label>
        <Input
          id="footer-newsletter-email"
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-9"
        />
        {/* Honeypot: hidden from people, filled in by bots */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />
        <Button type="submit" size="sm" className="h-9" disabled={status === "sending"}>
          {status === "sending" ? "Subscribing…" : "Subscribe"}
        </Button>
      </div>
      {status === "error" && (
        <p className="text-xs text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
      <p className="text-xs text-muted-foreground">No spam, ever.</p>
    </form>
  );
}
