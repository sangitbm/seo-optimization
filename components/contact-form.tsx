"use client";

import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { sendContactMessage } from "@/lib/public-forms";

/** fallbackEmail: shown with the visitor's message prefilled if saving fails. */
export function ContactForm({ fallbackEmail = "" }: { fallbackEmail?: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const [website, setWebsite] = useState(""); // honeypot

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setIsSubmitting(true);
    const result = await sendContactMessage({ name, email, subject, message, website });
    setIsSubmitting(false);

    if (!result.ok) {
      // Server or network trouble: offer email so the message isn't lost.
      const serverSide = (result.status ?? 0) === 0 || (result.status ?? 0) >= 500;
      if (serverSide && fallbackEmail) {
        setSaveFailed(true);
        return;
      }
      toast.error(result.error);
      return;
    }
    setSubmitted(true);
  };

  if (saveFailed) {
    const mailto = `mailto:${fallbackEmail}?subject=${encodeURIComponent(
      subject || `Message from ${name}`
    )}&body=${encodeURIComponent(`${message}\n\n${name} (${email})`)}`;
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 space-y-4" role="alert">
        <h2 className="text-2xl font-bold">We couldn&apos;t send that just now</h2>
        <p className="text-muted-foreground max-w-sm">
          Your message is still here. Send it by email instead and we&apos;ll get it straight away.
        </p>
        <Button render={<a href={mailto} />} nativeButton={false}>
          Email {fallbackEmail}
        </Button>
        <button type="button" className="text-sm underline text-muted-foreground" onClick={() => setSaveFailed(false)}>
          Back to the form
        </button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 space-y-4">
        <div className="bg-green-100 dark:bg-green-900/30 p-4 rounded-full">
          <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
        </div>
        <h2 className="text-2xl font-bold">Message Sent!</h2>
        <p className="text-muted-foreground max-w-sm">
          Thanks for getting in touch. We&apos;ll reply to your email address as soon as we can.
        </p>
        <Button variant="outline" onClick={() => { setSubmitted(false); setName(""); setEmail(""); setSubject(""); setMessage(""); setWebsite(""); }}>
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Your Name <span className="text-red-500">*</span></Label>
          <Input
            id="contact-name"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email Address <span className="text-red-500">*</span></Label>
          <Input
            id="contact-email"
            type="email"
            placeholder="john@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="h-11"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-subject">Subject</Label>
        <Input
          id="contact-subject"
          placeholder="e.g., Bug report, Feature request, General question..."
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="h-11"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message">Message <span className="text-red-500">*</span></Label>
        <Textarea
          id="contact-message"
          placeholder="Describe your question or issue in detail..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          className="min-h-[140px] resize-y"
        />
      </div>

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

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
      >
        <Send className="h-4 w-4" />
        {isSubmitting ? "Sending..." : "Send Message"}
      </Button>

      <p className="text-xs text-center text-muted-foreground">
        We usually reply within a few days.
      </p>
    </form>
  );
}
