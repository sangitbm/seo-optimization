import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { UtmBuilder } from "@/components/tools/utm-builder";

export async function generateMetadata() {
  return createToolMetadata(await getTool("utm-builder"));
}

export default async function UtmBuilderPage() {
  const tool = await getVisibleTool("utm-builder");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <UtmBuilder />
    </>
  );
}
