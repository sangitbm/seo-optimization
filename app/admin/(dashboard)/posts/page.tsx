import Link from "next/link";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { listPosts } from "@/lib/admin/content";
import { load } from "@/lib/admin/load";
import { LoadError, PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Blog posts" };

export default async function PostsPage() {
  const { data: posts, error } = await load(listPosts);

  return (
    <>
      <PageHeader
        title="Blog posts"
        description="Write, edit and publish posts. Drafts are saved but stay off the public site."
        actions={
          <Button className="gap-1.5" render={<Link href="/admin/posts/new" />}>
            <Plus className="h-4 w-4" />
            New post
          </Button>
        }
      />
      {error ? (
        <LoadError message={error} />
      ) : posts && posts.length === 0 ? (
        <div className="rounded-xl border bg-background p-10 text-center text-sm text-muted-foreground">
          No posts yet. <Link href="/admin/posts/new" className="text-primary hover:underline">Write the first one</Link>.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-background">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Status</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Published</th>
                <th className="px-4 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {posts!.map((post) => (
                <tr key={post.slug} className="hover:bg-muted/30">
                  <td className="max-w-0 px-4 py-3">
                    <Link href={`/admin/posts/${post.slug}`} className="block truncate font-medium hover:text-primary">
                      {post.title}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">/blog/{post.slug}</p>
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    {post.draft ? <Badge variant="secondary">Draft</Badge> : <Badge>Published</Badge>}
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-3 text-muted-foreground md:table-cell">
                    {post.date}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      {!post.draft && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`View ${post.title} on the site`}
                          render={<a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" />}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${post.title}`}
                        render={<Link href={`/admin/posts/${post.slug}`} />}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
