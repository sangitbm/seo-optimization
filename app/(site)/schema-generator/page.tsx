import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { SchemaGeneratorTool } from "@/components/tools/schema-generator";

export async function generateMetadata() {
  return createToolMetadata(await getTool("schema-generator"));
}

export default async function SchemaGeneratorPage() {
  const tool = await getVisibleTool("schema-generator");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <SchemaGeneratorTool />
    </>
  );
}
