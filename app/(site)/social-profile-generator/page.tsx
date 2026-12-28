import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { SocialProfileGenerator } from "@/components/tools/social-profile-generator";
import { toolContent } from "@/lib/tool-content";

export async function generateMetadata() {
  return createToolMetadata(await getTool("social-profile-generator"));
}

export default async function SocialProfileGeneratorPage() {
  const tool = await getVisibleTool("social-profile-generator");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <SocialProfileGenerator content={toolContent["social-profile-generator"]} />
    </>
  );
}
