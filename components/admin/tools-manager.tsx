"use client";

import { Fragment, useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CircleCheck, ChevronDown, ExternalLink, LoaderCircle, RotateCcw, Save } from "lucide-react";
import { saveTools } from "@/app/admin/actions";
import type { ManagedToolEdit } from "@/lib/admin/content";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toolsSignature } from "@/lib/tools-signature";
import { cn } from "@/lib/utils";

const CHECK_EVERY = 4_000;
/** Deploys normally take under a minute; after this, say something is off. */
const SLOW_AFTER = 4 * 60_000;

type ToolRow = ManagedToolEdit & { category: string };
type Defaults = Record<
  string,
  Pick<ManagedToolEdit, "name" | "shortDescription" | "description" | "keywords" | "popular">
>;

function toEdits(rows: ToolRow[]): ManagedToolEdit[] {
  return rows.map(({ category: _category, ...rest }) => rest);
}

export function ToolsManager({
  tools,
  defaults,
  live: initialLive,
}: {
  tools: ToolRow[];
  defaults: Defaults;
  /** toolsSignature() of what the live site shows right now */
  live: string;
}) {
  const router = useRouter();
  const [rows, setRows] = useState(tools);
  const [saved, setSaved] = useState(tools);
  const [open, setOpen] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [live, setLive] = useState(initialLive);
  const [published, setPublished] = useState(false);
  const [slow, setSlow] = useState(false);

  const dirty = useMemo(() => JSON.stringify(rows) !== JSON.stringify(saved), [rows, saved]);
  const target = useMemo(() => toolsSignature(saved), [saved]);
  const publishing = target !== live;

  // Saving redeploys the site, so ask it until it shows what was saved
  useEffect(() => {
    if (!publishing) return;
    const started = Date.now();
    const timer = setInterval(async () => {
      if (Date.now() - started > SLOW_AFTER) setSlow(true);
      try {
        const res = await fetch("/admin/live-tools", { cache: "no-store" });
        if (!res.ok) return;
        const { signature } = (await res.json()) as { signature: string };
        if (signature !== target) return;
        setLive(signature);
        setPublished(true);
        setSlow(false);
      } catch {
        // Offline or mid-deploy: the next check tries again
      }
    }, CHECK_EVERY);
    return () => clearInterval(timer);
  }, [publishing, target]);

  const visibleCount = rows.filter((r) => !r.hidden).length;

  function update(slug: string, patch: Partial<ToolRow>) {
    setRows((rs) => rs.map((r) => (r.slug === slug ? { ...r, ...patch } : r)));
  }

  function save() {
    startTransition(async () => {
      const result = await saveTools(toEdits(rows));
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setSlow(false);
      setPublished(false);
      setSaved(rows);
      router.refresh();
    });
  }

  return (
    <>
      <div className="overflow-hidden rounded-xl border bg-background">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Tool</th>
              <th className="hidden px-4 py-3 font-medium md:table-cell">Category</th>
              <th className="px-4 py-3 text-center font-medium">Visible</th>
              <th className="px-4 py-3 text-center font-medium">Popular</th>
              <th className="px-4 py-3">
                <span className="sr-only">Details</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((tool) => {
              const isOpen = open === tool.slug;
              const d = defaults[tool.slug];
              const customized =
                d &&
                (tool.name !== d.name ||
                  tool.shortDescription !== d.shortDescription ||
                  tool.description !== d.description ||
                  tool.keywords.join("|") !== d.keywords.join("|"));
              return (
                <Fragment key={tool.slug}>
                  <tr className={cn(tool.hidden && "bg-muted/30 text-muted-foreground")}>
                    <td className="max-w-0 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium">{tool.name}</span>
                        {tool.hidden && <Badge variant="secondary">Hidden</Badge>}
                        {customized && <Badge variant="outline">Edited</Badge>}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">/{tool.slug}</p>
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-muted-foreground md:table-cell">
                      {tool.category}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Switch
                        checked={!tool.hidden}
                        onCheckedChange={(checked) => update(tool.slug, { hidden: !checked })}
                        aria-label={`Show ${tool.name} on the site`}
                      />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Switch
                        checked={tool.popular && !tool.hidden}
                        disabled={tool.hidden}
                        onCheckedChange={(checked) => update(tool.slug, { popular: checked })}
                        aria-label={`Mark ${tool.name} as popular`}
                      />
                    </td>
                    <td className="px-2 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1"
                        aria-expanded={isOpen}
                        onClick={() => setOpen(isOpen ? null : tool.slug)}
                      >
                        Edit
                        <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
                      </Button>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr>
                      <td colSpan={5} className="bg-muted/20 px-4 py-5">
                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor={`${tool.slug}-name`}>Name</Label>
                            <Input
                              id={`${tool.slug}-name`}
                              value={tool.name}
                              onChange={(e) => update(tool.slug, { name: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`${tool.slug}-keywords`}>Search keywords</Label>
                            <Input
                              id={`${tool.slug}-keywords`}
                              value={tool.keywords.join(", ")}
                              onChange={(e) =>
                                update(tool.slug, {
                                  keywords: e.target.value.split(",").map((k) => k.trimStart()),
                                })
                              }
                            />
                          </div>
                          <div className="space-y-2 md:col-span-2">
                            <Label htmlFor={`${tool.slug}-short`}>Short description (tool cards)</Label>
                            <Input
                              id={`${tool.slug}-short`}
                              value={tool.shortDescription}
                              onChange={(e) => update(tool.slug, { shortDescription: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2 md:col-span-2">
                            <div className="flex items-center justify-between">
                              <Label htmlFor={`${tool.slug}-desc`}>Description (page meta description)</Label>
                              <span className="text-xs tabular-nums text-muted-foreground">
                                {tool.description.length}/160
                              </span>
                            </div>
                            <Textarea
                              id={`${tool.slug}-desc`}
                              value={tool.description}
                              onChange={(e) => update(tool.slug, { description: e.target.value })}
                              className="min-h-[80px]"
                            />
                          </div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {d && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1.5"
                              onClick={() =>
                                update(tool.slug, {
                                  name: d.name,
                                  shortDescription: d.shortDescription,
                                  description: d.description,
                                  keywords: d.keywords,
                                })
                              }
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Reset text to default
                            </Button>
                          )}
                          {!saved.find((s) => s.slug === tool.slug)?.hidden && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="gap-1.5"
                              render={<a href={`/${tool.slug}`} target="_blank" rel="noopener noreferrer" />}
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Open tool
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        Hidden tools disappear from the homepage, menus, search and sitemap, and their page redirects to the
        homepage. Popular tools also show under &ldquo;Most Popular Tools&rdquo; at the top of the homepage; a
        hidden tool can&apos;t be popular. {visibleCount} of {rows.length} tools visible.
      </p>

      {(dirty || publishing || published) && (
        <div
          className="sticky bottom-4 mt-6 flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border bg-background p-3 pl-4 shadow-lg"
          role="status"
        >
          {dirty ? (
            <>
              <p className="text-sm">Not saved yet. Nothing changes on your site until you save.</p>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setRows(saved)} disabled={pending}>
                  Discard
                </Button>
                <Button size="sm" className="gap-1.5" onClick={save} disabled={pending}>
                  <Save className="h-4 w-4" />
                  {pending ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </>
          ) : publishing ? (
            <p className="flex items-center gap-2.5 text-sm">
              <LoaderCircle className="h-4 w-4 shrink-0 animate-spin text-brand" aria-hidden="true" />
              {slow
                ? "Saved, but it's taking longer than usual to go live. Check the latest deployment in Vercel."
                : "Saved. Updating your live site, usually under a minute. This will say when it's done."}
            </p>
          ) : (
            <>
              <p className="flex items-center gap-2.5 text-sm">
                <CircleCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Your change is live.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                render={<a href="/" target="_blank" rel="noopener noreferrer" />}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View homepage
              </Button>
            </>
          )}
        </div>
      )}
    </>
  );
}
