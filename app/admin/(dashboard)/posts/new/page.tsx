import { PostEditor } from "@/components/admin/post-editor";
import { PageHeader } from "@/components/admin/page-header";
import { siteSettings } from "@/lib/site-settings";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  await requireAdmin();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <PageHeader title="New post" />
      <PostEditor
        initial={{
          originalSlug: "",
          slug: "",
          title: "",
          seoTitle: "",
          description: "",
          date: today,
          updated: "",
          author: `${siteSettings.siteName} Team`,
          tags: [],
          image: "",
          draft: true,
          content: "",
        }}
      />
    </>
  );
}
