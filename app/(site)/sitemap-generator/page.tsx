import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { SitemapGeneratorTool } from "@/components/tools/sitemap-generator";

export async function generateMetadata() {
  return createToolMetadata(await getTool("sitemap-generator"));
}

export default async function SitemapGeneratorPage() {
  const tool = await getVisibleTool("sitemap-generator");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <SitemapGeneratorTool />
    </>
  );
}
