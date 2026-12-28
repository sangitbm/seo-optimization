import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { TwitterCardGeneratorTool } from "@/components/tools/twitter-card-generator";

export async function generateMetadata() {
  return createToolMetadata(await getTool("twitter-card-generator"));
}

export default async function TwitterCardGeneratorPage() {
  const tool = await getVisibleTool("twitter-card-generator");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <TwitterCardGeneratorTool />
    </>
  );
}
