import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { WordCounter } from "@/components/tools/word-counter";

export async function generateMetadata() {
  return createToolMetadata(await getTool("word-counter"));
}

export default async function WordCounterPage() {
  const tool = await getVisibleTool("word-counter");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <WordCounter />
    </>
  );
}
