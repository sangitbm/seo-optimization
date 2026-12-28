import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { KeywordDensityCheckerTool } from "@/components/tools/keyword-density-checker";

export async function generateMetadata() {
  return createToolMetadata(await getTool("keyword-density-checker"));
}

export default async function KeywordDensityCheckerPage() {
  const tool = await getVisibleTool("keyword-density-checker");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <KeywordDensityCheckerTool />
    </>
  );
}
