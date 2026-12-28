import { ToolStructuredData } from "@/components/tool-structured-data";
import { createToolMetadata } from "@/lib/metadata";
import { getTool, getVisibleTool } from "@/lib/live-tools";
import { QRCodeGeneratorTool } from "@/components/tools/qr-code-generator";

export async function generateMetadata() {
  return createToolMetadata(await getTool("qr-code-generator"));
}

export default async function QrCodeGeneratorPage() {
  const tool = await getVisibleTool("qr-code-generator");
  return (
    <>
      <ToolStructuredData tool={tool} />
      <QRCodeGeneratorTool />
    </>
  );
}
