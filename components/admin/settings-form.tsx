"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { saveSettings } from "@/app/admin/actions";
import { SOCIAL_NETWORKS, type SiteSettings } from "@/lib/site-settings";

const SOCIAL_LABELS: Record<(typeof SOCIAL_NETWORKS)[number], string> = {
  x: "X (Twitter)",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  instagram: "Instagram",
  github: "GitHub",
};
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 rounded-xl border bg-background p-5 md:grid-cols-3">
      <div>
        <h2 className="font-semibold">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="space-y-4 md:col-span-2">{children}</div>
    </section>
  );
}

function Field({
  id,
  label,
  hint,
  count,
  children,
}: {
  id: string;
  label: string;
  hint?: React.ReactNode;
  count?: { value: string; ideal: number };
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        {count && (
          <span
            className={cn(
              "text-xs tabular-nums",
              count.value.length > count.ideal ? "text-amber-600" : "text-muted-foreground"
            )}
          >
            {count.value.length}/{count.ideal}
          </span>
        )}
      </div>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </div>
  );
}

export function SettingsForm({ initial, version: initialVersion }: { initial: SiteSettings; version?: string }) {
  const router = useRouter();
  const [s, setS] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [version, setVersion] = useState(initialVersion);
  const [pending, startTransition] = useTransition();
  const dirty = JSON.stringify(s) !== JSON.stringify(saved);

  function set<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setS((prev) => ({ ...prev, [key]: value }));
  }
  function setIn<K extends "owner" | "social" | "analytics" | "ads" | "announcement" | "contactForm" | "newsletter">(
    key: K,
    patch: Partial<SiteSettings[K]>
  ) {
    setS((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  }

  function save() {
    startTransition(async () => {
      const result = await saveSettings(s, version);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.notice);
      setSaved(s);
      setVersion(result.version);
      router.refresh();
    });
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <Section title="General & SEO" description="Used in page titles, search results and social previews.">
        <Field id="siteName" label="Site name" hint={<>Page titles end with &ldquo;| {s.siteName || "Site name"}&rdquo;.</>}>
          <Input id="siteName" value={s.siteName} onChange={(e) => set("siteName", e.target.value)} />
        </Field>
        <Field id="defaultTitle" label="Homepage title" count={{ value: s.defaultTitle, ideal: 60 }}>
          <Input id="defaultTitle" value={s.defaultTitle} onChange={(e) => set("defaultTitle", e.target.value)} />
        </Field>
        <Field
          id="description"
          label="Site description"
          count={{ value: s.description, ideal: 160 }}
          hint="Default meta description for the homepage and social shares."
        >
          <Textarea
            id="description"
            value={s.description}
            onChange={(e) => set("description", e.target.value)}
            className="min-h-[80px]"
          />
        </Field>
      </Section>

      <Section title="Contact" description="How visitors reach you from the Contact page.">
        <Toggle
          label="Contact form"
          description="Messages appear under Messages in this dashboard."
          checked={s.contactForm.enabled}
          onChange={(enabled) => setIn("contactForm", { enabled })}
        />
        <Field id="contactEmail" label="Contact email" hint="Shown on the Contact page. Leave empty to hide it.">
          <Input
            id="contactEmail"
            type="email"
            value={s.contactEmail}
            onChange={(e) => set("contactEmail", e.target.value)}
          />
        </Field>
      </Section>

      <Section
        title="Brand & social profiles"
        description="Who runs the site, and its official profiles. Shown on the About page and footer, and given to Google as structured data, which helps it recognise your brand."
      >
        <Field id="ownerName" label="Your name or business name" hint="Shown on the About page as the person behind the site.">
          <Input id="ownerName" value={s.owner.name} onChange={(e) => setIn("owner", { name: e.target.value })} />
        </Field>
        <Field id="ownerBio" label="Short bio" hint="One or two sentences: who you are and why you built these tools.">
          <Textarea id="ownerBio" value={s.owner.bio} onChange={(e) => setIn("owner", { bio: e.target.value })} className="min-h-[72px]" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          {SOCIAL_NETWORKS.map((k) => (
            <Field key={k} id={`social-${k}`} label={SOCIAL_LABELS[k]}>
              <Input
                id={`social-${k}`}
                type="url"
                placeholder="https://…"
                value={s.social[k]}
                onChange={(e) => setIn("social", { [k]: e.target.value } as Partial<SiteSettings["social"]>)}
              />
            </Field>
          ))}
        </div>
      </Section>

      <Section title="Newsletter" description="Signups appear under Subscribers.">
        <Toggle
          label="Signup form in the footer"
          checked={s.newsletter.footerSignup}
          onChange={(footerSignup) => setIn("newsletter", { footerSignup })}
        />
        <Toggle
          label="Signup popup"
          description="Shown once per visitor after a delay."
          checked={s.newsletter.popup}
          onChange={(popup) => setIn("newsletter", { popup })}
        />
        {s.newsletter.popup && (
          <Field id="popupDelay" label="Popup delay (seconds)">
            <Input
              id="popupDelay"
              type="number"
              min={0}
              max={120}
              value={s.newsletter.popupDelaySeconds}
              onChange={(e) => setIn("newsletter", { popupDelaySeconds: Number(e.target.value) })}
              className="w-32"
            />
          </Field>
        )}
      </Section>

      <Section title="Announcement bar" description="A short notice above the header on every page.">
        <Toggle
          label="Show announcement"
          checked={s.announcement.enabled}
          onChange={(enabled) => setIn("announcement", { enabled })}
        />
        <Field id="annText" label="Text">
          <Input
            id="annText"
            value={s.announcement.text}
            onChange={(e) => setIn("announcement", { text: e.target.value })}
            placeholder="New: the SERP Simulator now supports mobile previews."
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="annLinkText" label="Link text (optional)">
            <Input
              id="annLinkText"
              value={s.announcement.linkText}
              onChange={(e) => setIn("announcement", { linkText: e.target.value })}
              placeholder="Try it"
            />
          </Field>
          <Field id="annLinkUrl" label="Link URL (optional)">
            <Input
              id="annLinkUrl"
              value={s.announcement.linkUrl}
              onChange={(e) => setIn("announcement", { linkUrl: e.target.value })}
              placeholder="/serp-simulator"
            />
          </Field>
        </div>
        {s.announcement.enabled && s.announcement.text && (
          <div className="rounded-md bg-primary px-4 py-2 text-center text-sm text-primary-foreground">
            {s.announcement.text}{" "}
            {s.announcement.linkText && <span className="font-semibold underline">{s.announcement.linkText}</span>}
          </div>
        )}
      </Section>

      <Section
        title="Analytics & ads"
        description="Both follow each visitor's choice in the cookie banner (Google Consent Mode)."
      >
        <Field id="ga" label="Google Analytics 4 measurement ID" hint="Looks like G-XXXXXXXXXX. Leave empty to turn analytics off.">
          <Input
            id="ga"
            value={s.analytics.gaMeasurementId}
            onChange={(e) => setIn("analytics", { gaMeasurementId: e.target.value.toUpperCase() })}
            placeholder="G-XXXXXXXXXX"
          />
        </Field>
        <Field id="adsense" label="AdSense publisher ID" hint="Looks like ca-pub-1234567890123456.">
          <Input
            id="adsense"
            value={s.ads.adsenseClientId}
            onChange={(e) => setIn("ads", { adsenseClientId: e.target.value.trim() })}
            placeholder="ca-pub-…"
          />
        </Field>
        <Toggle
          label="Show ads (AdSense auto ads)"
          description="Before turning this on, set up a Google-certified consent message in AdSense → Privacy & messaging."
          checked={s.ads.enabled}
          onChange={(enabled) => setIn("ads", { enabled })}
        />
      </Section>

      <div
        className={cn(
          "sticky bottom-4 flex items-center justify-between gap-4 rounded-xl border bg-background p-3 pl-4 shadow-lg transition-opacity",
          dirty ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        aria-hidden={!dirty}
      >
        <p className="text-sm">You have unsaved changes.</p>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => setS(saved)} disabled={pending}>
            Discard
          </Button>
          <Button type="submit" size="sm" className="gap-1.5" disabled={pending}>
            <Save className="h-4 w-4" />
            {pending ? "Saving…" : "Save settings"}
          </Button>
        </div>
      </div>
    </form>
  );
}
