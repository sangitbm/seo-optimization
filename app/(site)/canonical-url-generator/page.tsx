import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { CanonicalUrlGeneratorTool } from "@/components/tools/canonical-url-generator";

export async function generateMetadata() {
  return createToolMetadata(await getTool("canonical-url-generator"));
}

export default async function CanonicalUrlGeneratorPage() {
  const tool = await getVisibleTool("canonical-url-generator");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <CanonicalUrlGeneratorTool />
    </>
  );
}
