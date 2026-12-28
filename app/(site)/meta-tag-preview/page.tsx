import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { MetaTagPreviewTool } from "@/components/tools/meta-tag-preview";

export async function generateMetadata() {
  return createToolMetadata(await getTool("meta-tag-preview"));
}

export default async function MetaTagPreviewPage() {
  const tool = await getVisibleTool("meta-tag-preview");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <MetaTagPreviewTool />
    </>
  );
}
