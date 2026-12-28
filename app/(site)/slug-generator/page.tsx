import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { SlugGeneratorTool } from "@/components/tools/slug-generator";

export async function generateMetadata() {
  return createToolMetadata(await getTool("slug-generator"));
}

export default async function SlugGeneratorPage() {
  const tool = await getVisibleTool("slug-generator");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <SlugGeneratorTool />
    </>
  );
}
