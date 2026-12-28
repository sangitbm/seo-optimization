import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { JsonFormatter } from "@/components/tools/json-formatter";

export async function generateMetadata() {
  return createToolMetadata(await getTool("json-formatter"));
}

export default async function JsonFormatterPage() {
  const tool = await getVisibleTool("json-formatter");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <JsonFormatter />
    </>
  );
}
