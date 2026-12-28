import { getManagedTools } from "@/lib/admin/content";
import { load } from "@/lib/admin/load";
import { LoadError, PageHeader } from "@/components/admin/page-header";
import { ToolsManager } from "@/components/admin/tools-manager";
import { getAllTools } from "@/lib/live-tools";
import { baseTools } from "@/lib/tools-data";
import { toolsSignature } from "@/lib/tools-signature";

export const metadata = { title: "Tools" };

export default async function ToolsPage() {
  const { data, error } = await load(getManagedTools);

  return (
    <>
      <PageHeader
        title="Tools"
        description="Show or hide tools, mark them as popular, and edit how they're described across the site."
      />
      {error ? (
        <LoadError message={error} />
      ) : (
        <ToolsManager
          tools={data!.tools.map((t) => ({
            slug: t.slug,
            category: t.category,
            hidden: t.hidden,
            name: t.name,
            shortDescription: t.shortDescription,
            description: t.description,
            keywords: t.keywords,
            popular: t.popular,
          }))}
          live={toolsSignature(await getAllTools())}
          defaults={Object.fromEntries(
            baseTools.map((t) => [
              t.slug,
              {
                name: t.name,
                shortDescription: t.shortDescription,
                description: t.description,
                keywords: t.keywords,
                popular: t.popular,
              },
            ])
          )}
        />
      )}
    </>
  );
}
