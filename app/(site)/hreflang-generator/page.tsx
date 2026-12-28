import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { HreflangGeneratorTool } from "@/components/tools/hreflang-generator";

export async function generateMetadata() {
  return createToolMetadata(await getTool("hreflang-generator"));
}

export default async function HreflangGeneratorPage() {
  const tool = await getVisibleTool("hreflang-generator");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <HreflangGeneratorTool />
    </>
  );
}
