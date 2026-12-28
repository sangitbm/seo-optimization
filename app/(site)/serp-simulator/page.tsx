import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { SerpSimulator } from "@/components/tools/serp-simulator";

export async function generateMetadata() {
  return createToolMetadata(await getTool("serp-simulator"));
}

export default async function SerpSimulatorPage() {
  const tool = await getVisibleTool("serp-simulator");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <SerpSimulator />
    </>
  );
}
