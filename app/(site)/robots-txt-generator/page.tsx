import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { RobotsTxtGeneratorTool } from "@/components/tools/robots-txt-generator";

export async function generateMetadata() {
  return createToolMetadata(await getTool("robots-txt-generator"));
}

export default async function RobotsTxtGeneratorPage() {
  const tool = await getVisibleTool("robots-txt-generator");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <RobotsTxtGeneratorTool />
    </>
  );
}
