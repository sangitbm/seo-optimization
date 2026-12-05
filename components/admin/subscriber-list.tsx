"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Download, Search, Trash2 } from "lucide-react";
import { deleteSubscriber } from "@/app/admin/actions";
import type { Subscriber } from "@/lib/admin/inbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function csvCell(value: string) {
  // Quote every cell and neutralise spreadsheet formulas
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function SubscriberList({ subscribers }: { subscribers: Subscriber[] }) {
  const router = useRouter();
  const [items, setItems] = useState(subscribers);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((s) => s.email.includes(q)) : items;
  }, [items, query]);

  function exportCsv() {
    const rows = [["email", "source", "subscribed_at"], ...items.map((s) => [s.email, s.source, s.createdAt])];
    const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyEmails() {
    try {
      await navigator.clipboard.writeText(items.map((s) => s.email).join(", "));
      toast.success(`Copied ${items.length} email address${items.length === 1 ? "" : "es"}.`);
    } catch {
      toast.error("Couldn't copy to the clipboard.");
    }
  }

  function remove(email: string) {
    setBusy(email);
    startTransition(async () => {
      const result = await deleteSubscriber(email);
      setBusy(null);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setItems((list) => list.filter((s) => s.email !== email));
      toast.success(result.notice);
      router.refresh();
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border bg-background p-10 text-center text-sm text-muted-foreground">
        No subscribers yet. Turn on the newsletter signup in Site settings to start collecting them.
      </div>
    );
  }

  return (
    <>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search subscribers"
            placeholder="Search emails"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-8"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={copyEmails}>
            <Copy className="h-4 w-4" />
            Copy all
          </Button>
          <Button size="sm" className="gap-1.5" onClick={exportCsv}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border bg-background">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="hidden px-4 py-3 font-medium sm:table-cell">Signed up from</th>
              <th className="hidden px-4 py-3 font-medium md:table-cell">Date</th>
              <th className="px-4 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {shown.map((s) => (
              <tr key={s.email}>
                <td className="max-w-0 truncate px-4 py-3">{s.email}</td>
                <td className="hidden px-4 py-3 capitalize text-muted-foreground sm:table-cell">{s.source}</td>
                <td className="hidden whitespace-nowrap px-4 py-3 text-muted-foreground md:table-cell">
                  {new Date(s.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </td>
                <td className="px-2 py-3 text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${s.email}`}
                    disabled={busy === s.email}
                    onClick={() => remove(s.email)}
                    className="text-muted-foreground hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {items.length} subscriber{items.length === 1 ? "" : "s"}
        {query && ` · ${shown.length} shown`}
      </p>
    </>
  );
}
