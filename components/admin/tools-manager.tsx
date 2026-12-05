"use client";

import { Fragment, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronDown, ExternalLink, RotateCcw, Save } from "lucide-react";
import { saveTools } from "@/app/admin/actions";
import type { ManagedToolEdit } from "@/lib/admin/content";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type ToolRow = ManagedToolEdit & { category: string };
type Defaults = Record<
  string,
  Pick<ManagedToolEdit, "name" | "shortDescription" | "description" | "keywords" | "popular">
>;

function toEdits(rows: ToolRow[]): ManagedToolEdit[] {
  return rows.map(({ category: _category, ...rest }) => rest);
}

export function ToolsManager({ tools, defaults }: { tools: ToolRow[]; defaults: Defaults }) {
  const router = useRouter();
  const [rows, setRows] = useState(tools);
  const [saved, setSaved] = useState(tools);
  const [open, setOpen] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const dirty = useMemo(() => JSON.stringify(rows) !== JSON.stringify(saved), [rows, saved]);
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
      toast.success(result.notice);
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
                        checked={tool.popular}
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
        homepage. {visibleCount} of {rows.length} tools visible.
      </p>

      <div
        className={cn(
          "sticky bottom-4 mt-6 flex items-center justify-between gap-4 rounded-xl border bg-background p-3 pl-4 shadow-lg transition-opacity",
          dirty ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        aria-hidden={!dirty}
      >
        <p className="text-sm">You have unsaved changes.</p>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setRows(saved)} disabled={pending}>
            Discard
          </Button>
          <Button size="sm" className="gap-1.5" onClick={save} disabled={pending}>
            <Save className="h-4 w-4" />
            {pending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>
    </>
  );
}
