import { notFound } from "next/navigation";
import { getPost } from "@/lib/admin/content";
import { load } from "@/lib/admin/load";
import { LoadError, PageHeader } from "@/components/admin/page-header";
import { PostEditor } from "@/components/admin/post-editor";

export const metadata = { title: "Edit post" };

export default async function EditPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data: post, error } = await load(() => getPost(slug));
  if (error) {
    return (
      <>
        <PageHeader title="Edit post" />
        <LoadError message={error} />
      </>
    );
  }
  if (!post) notFound();

  return (
    <>
      <PageHeader title="Edit post" description={`/blog/${post.meta.slug}`} />
      <PostEditor
        initial={{
          originalSlug: post.meta.slug,
          version: post.version,
          slug: post.meta.slug,
          title: post.meta.title,
          seoTitle: post.meta.seoTitle ?? "",
          description: post.meta.description,
          date: post.meta.date,
          updated: post.meta.updated ?? "",
          author: post.meta.author,
          tags: post.meta.tags ?? [],
          image: post.meta.image ?? "",
          draft: !!post.meta.draft,
          content: post.content.replace(/^\s+/, ""),
        }}
      />
    </>
  );
}
