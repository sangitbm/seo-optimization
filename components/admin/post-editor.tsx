"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import { Save, Trash2 } from "lucide-react";
import { type PostInput, deletePost, savePost } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SITE_URL_DISPLAY } from "@/components/admin/constants";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

function Counter({ value, ideal, max }: { value: string; ideal: number; max: number }) {
  const n = value.length;
  const color = n === 0 || n > max ? "text-red-600" : n > ideal ? "text-amber-600" : "text-muted-foreground";
  return (
    <span className={`text-xs tabular-nums ${color}`}>
      {n}/{ideal}
    </span>
  );
}

export function PostEditor({ initial }: { initial: PostInput }) {
  const router = useRouter();
  const [post, setPost] = useState<PostInput>(initial);
  const [tagsText, setTagsText] = useState(initial.tags.join(", "));
  const [slugTouched, setSlugTouched] = useState(!!initial.originalSlug);
  const [saved, setSaved] = useState(initial);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();
  const isNew = !initial.originalSlug;

  const current: PostInput = useMemo(
    () => ({ ...post, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean) }),
    [post, tagsText]
  );
  const dirty = JSON.stringify(current) !== JSON.stringify(saved);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  function update<K extends keyof PostInput>(key: K, value: PostInput[K]) {
    setPost((p) => {
      const next = { ...p, [key]: value };
      if (key === "title" && !slugTouched) next.slug = slugify(String(value));
      return next;
    });
  }

  function handleSave() {
    startTransition(async () => {
      const result = await savePost(current);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.notice);
      // Later saves must send the new version, and an existing post's
      // original slug is now the saved one.
      const savedPost: PostInput = {
        ...current,
        version: result.version,
        originalSlug: result.slug ?? current.slug,
      };
      setPost((p) => ({ ...p, version: result.version, originalSlug: savedPost.originalSlug }));
      setSaved(savedPost);
      if (result.slug && result.slug !== initial.originalSlug) {
        router.replace(`/admin/posts/${result.slug}`);
      }
      router.refresh();
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deletePost(initial.originalSlug);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Post deleted.");
      setSaved(current);
      router.push("/admin/posts");
      router.refresh();
    });
  }

  const renamed = !isNew && post.slug !== initial.originalSlug;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <section className="space-y-4 rounded-xl border bg-background p-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="post-title">Title</Label>
              <Counter value={post.title} ideal={60} max={150} />
            </div>
            <Input
              id="post-title"
              value={post.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="How to write a meta description that gets clicks"
              className="h-10 text-base"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="post-seo-title">Search title (optional)</Label>
              <Counter value={post.seoTitle || post.title} ideal={60} max={70} />
            </div>
            <Input
              id="post-seo-title"
              value={post.seoTitle}
              onChange={(e) => update("seoTitle", e.target.value)}
              placeholder="A shorter title for Google, if the title above is over 60 characters"
            />
            <p className="text-xs text-muted-foreground">
              Shown in Google and the browser tab. The page heading still uses the title above.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="post-description">Meta description</Label>
              <Counter value={post.description} ideal={160} max={300} />
            </div>
            <Textarea
              id="post-description"
              value={post.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="One or two sentences shown in search results."
              className="min-h-[72px]"
            />
          </div>
        </section>

        <section className="rounded-xl border bg-background p-5">
          <Tabs defaultValue="write">
            <div className="mb-3 flex items-center justify-between">
              <Label>Content</Label>
              <TabsList>
                <TabsTrigger value="write">Write</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="write">
              <Textarea
                aria-label="Post content (Markdown)"
                value={post.content}
                onChange={(e) => update("content", e.target.value)}
                placeholder={"Start with an intro paragraph.\n\n## First section\n\nUse ## and ### for headings — the title above is the page's only H1."}
                className="min-h-[480px] font-mono text-sm leading-relaxed"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Markdown: <code>## Heading</code>, <code>**bold**</code>, <code>[link](https://…)</code>,{" "}
                <code>- list item</code>, tables and code blocks.
              </p>
            </TabsContent>
            <TabsContent value="preview">
              <article className="prose prose-stone prose-a:text-brand min-h-[480px] max-w-none rounded-lg border p-5 dark:prose-invert">
                <h1>{post.title || "Untitled post"}</h1>
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{ h1: ({ node: _node, ...props }) => <h2 {...props} /> }}
                >
                  {post.content || "_Nothing to preview yet._"}
                </ReactMarkdown>
              </article>
            </TabsContent>
          </Tabs>
        </section>
      </div>

      <aside className="space-y-6">
        <section className="space-y-4 rounded-xl border bg-background p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{post.draft ? "Draft" : "Published"}</p>
              <p className="text-xs text-muted-foreground">
                {post.draft ? "Not visible on the site" : "Visible on the site and in the sitemap"}
              </p>
            </div>
            <Switch
              checked={!post.draft}
              onCheckedChange={(checked) => update("draft", !checked)}
              aria-label="Published"
            />
          </div>
          <Button className="w-full gap-1.5" onClick={handleSave} disabled={pending || (!dirty && !isNew)}>
            <Save className="h-4 w-4" />
            {pending ? "Saving…" : isNew ? (post.draft ? "Save draft" : "Publish") : dirty ? "Save changes" : "Saved"}
          </Button>
          {!isNew && (
            <Button
              variant="ghost"
              className="w-full gap-1.5 text-red-600 hover:text-red-700"
              onClick={() => setConfirmDelete(true)}
              disabled={pending}
            >
              <Trash2 className="h-4 w-4" />
              Delete post
            </Button>
          )}
        </section>

        <section className="space-y-4 rounded-xl border bg-background p-5">
          <div className="space-y-2">
            <Label htmlFor="post-slug">URL slug</Label>
            <Input
              id="post-slug"
              value={post.slug}
              onChange={(e) => {
                setSlugTouched(true);
                update("slug", slugify(e.target.value.replace(/\s/g, "-")) || "");
              }}
              placeholder="my-new-post"
            />
            <p className="break-all text-xs text-muted-foreground">/blog/{post.slug || "…"}</p>
            {renamed && (
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Changing the URL of a published post breaks existing links to it.
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="post-date">Publish date</Label>
              <Input id="post-date" type="date" value={post.date} onChange={(e) => update("date", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="post-updated">Updated</Label>
              <Input
                id="post-updated"
                type="date"
                value={post.updated}
                onChange={(e) => update("updated", e.target.value)}
              />
            </div>
          </div>
          {!isNew && (
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => update("updated", new Date().toISOString().slice(0, 10))}
            >
              Set &ldquo;Updated&rdquo; to today
            </Button>
          )}
          <div className="space-y-2">
            <Label htmlFor="post-author">Author</Label>
            <Input id="post-author" value={post.author} onChange={(e) => update("author", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="post-tags">Tags</Label>
            <Input
              id="post-tags"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="SEO, Guide"
            />
            <p className="text-xs text-muted-foreground">Separate with commas.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="post-image">Image (optional)</Label>
            <Input
              id="post-image"
              value={post.image}
              onChange={(e) => update("image", e.target.value)}
              placeholder="/images/blog/my-post.png"
            />
          </div>
        </section>

        <section className="rounded-xl border bg-background p-5">
          <p className="mb-3 text-sm font-medium">Search result preview</p>
          <div className="space-y-0.5">
            <p className="truncate text-xs text-muted-foreground">
              {SITE_URL_DISPLAY} › blog › {post.slug || "…"}
            </p>
            <p className="line-clamp-1 text-[17px] leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">
              {post.seoTitle || post.title || "Post title"}
            </p>
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {post.description || "The meta description appears here."}
            </p>
          </div>
        </section>
      </aside>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this post?</DialogTitle>
            <DialogDescription>
              &ldquo;{initial.title}&rdquo; will be removed from the site. You can still recover it from the
              GitHub history.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setConfirmDelete(false);
                handleDelete();
              }}
            >
              Delete post
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
