import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { RedirectGeneratorTool } from "@/components/tools/redirect-generator";

export async function generateMetadata() {
  return createToolMetadata(await getTool("redirect-generator"));
}

export default async function RedirectGeneratorPage() {
  const tool = await getVisibleTool("redirect-generator");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <RedirectGeneratorTool />
    </>
  );
}
