import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { OpenGraphGeneratorTool } from "@/components/tools/open-graph-generator";

export async function generateMetadata() {
  return createToolMetadata(await getTool("open-graph-generator"));
}

export default async function OpenGraphGeneratorPage() {
  const tool = await getVisibleTool("open-graph-generator");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <OpenGraphGeneratorTool />
    </>
  );
}
