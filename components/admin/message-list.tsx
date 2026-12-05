"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { deleteMessage, markMessage } from "@/app/admin/actions";
import type { ContactMessage } from "@/lib/admin/inbox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MessageList({ messages }: { messages: ContactMessage[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  // Optimistic local copy so actions feel instant
  const [items, setItems] = useState(messages);
  const shown = filter === "unread" ? items.filter((m) => !m.read) : items;

  function run(id: string, fn: () => Promise<{ ok: boolean; error?: string; notice?: string }>, apply: () => void) {
    setBusy(id);
    startTransition(async () => {
      const result = await fn();
      setBusy(null);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      apply();
      if (result.notice) toast.success(result.notice);
      router.refresh();
    });
  }

  function toggle(m: ContactMessage) {
    const opening = open !== m.id;
    setOpen(opening ? m.id : null);
    if (opening && !m.read) {
      // Show it as read straight away; put it back if saving fails
      const setRead = (read: boolean) =>
        setItems((list) => list.map((x) => (x.id === m.id ? { ...x, read } : x)));
      setRead(true);
      startTransition(async () => {
        const result = await markMessage(m.id, m.createdAt, true);
        if (!result.ok) {
          setRead(false);
          toast.error(result.error);
          return;
        }
        router.refresh();
      });
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border bg-background p-10 text-center text-sm text-muted-foreground">
        No messages yet. They&apos;ll show up here when someone uses the contact form.
      </div>
    );
  }

  return (
    <>
      <div className="mb-3 flex gap-1">
        {(["all", "unread"] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "secondary" : "ghost"} onClick={() => setFilter(f)}>
            {f === "all" ? "All" : "Unread"}
          </Button>
        ))}
      </div>
      <ul className="divide-y overflow-hidden rounded-xl border bg-background">
        {shown.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">No unread messages.</li>}
        {shown.map((m) => {
          const isOpen = open === m.id;
          return (
            <li key={m.id} className={cn(!m.read && "bg-primary/[0.03]")}>
              <button
                type="button"
                onClick={() => toggle(m)}
                aria-expanded={isOpen}
                className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted/40"
              >
                <span
                  className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", m.read ? "bg-transparent" : "bg-primary")}
                  aria-label={m.read ? undefined : "Unread"}
                />
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate text-sm", !m.read && "font-semibold")}>
                    {m.name} <span className="font-normal text-muted-foreground">&lt;{m.email}&gt;</span>
                  </p>
                  <p className="truncate text-sm">{m.subject || "(no subject)"}</p>
                  {!isOpen && <p className="truncate text-sm text-muted-foreground">{m.message}</p>}
                </div>
                <time className="shrink-0 text-xs text-muted-foreground" dateTime={m.createdAt}>
                  {formatDate(m.createdAt)}
                </time>
              </button>
              {isOpen && (
                <div className="px-4 pb-4 pl-9">
                  <p className="whitespace-pre-wrap rounded-lg bg-muted/40 p-4 text-sm leading-relaxed">{m.message}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      className="gap-1.5"
                      render={
                        <a
                          href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(
                            `Re: ${m.subject || "Your message"}`
                          )}`}
                        />
                      }
                    >
                      <Reply className="h-4 w-4" />
                      Reply by email
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      disabled={busy === m.id}
                      onClick={() =>
                        run(m.id, () => markMessage(m.id, m.createdAt, !m.read), () =>
                          setItems((list) => list.map((x) => (x.id === m.id ? { ...x, read: !m.read } : x)))
                        )
                      }
                    >
                      {m.read ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                      Mark {m.read ? "unread" : "read"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="gap-1.5 text-red-600 hover:text-red-700"
                      disabled={busy === m.id}
                      onClick={() =>
                        run(m.id, () => deleteMessage(m.id, m.createdAt), () => {
                          setItems((list) => list.filter((x) => x.id !== m.id));
                          setOpen(null);
                        })
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
