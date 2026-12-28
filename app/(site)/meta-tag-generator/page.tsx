import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { MetaTagGeneratorTool } from "@/components/tools/meta-tag-generator";

export async function generateMetadata() {
  return createToolMetadata(await getTool("meta-tag-generator"));
}

export default async function MetaTagGeneratorPage() {
  const tool = await getVisibleTool("meta-tag-generator");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <MetaTagGeneratorTool />
    </>
  );
}
