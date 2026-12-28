import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { redirect } from "next/navigation";
import { getContentStore } from "@/lib/admin/store";
import {
  type ManagedTool,
  type Tool,
  type ToolOverrides,
  applyToolOverrides,
  builtOverrides,
} from "@/lib/tools-data";

/**
 * The tools as the public site shows them right now.
 *
 * Saving in /admin/tools commits content/tools.json and then refreshes these
 * pages (see saveTools), so a change shows up without a new deployment.
 * vercel.json skips the deployment when nothing else changed.
 */
export const TOOLS_TAG = "tools";

const TOOLS_PATH = "content/tools.json";
const building = process.env.NEXT_PHASE === "phase-production-build";

const readSaved = unstable_cache(
  async (): Promise<ToolOverrides> => {
    const file = await getContentStore().read(TOOLS_PATH);
    return file ? (JSON.parse(file.content) as ToolOverrides) : {};
  },
  // This cache outlives a deployment, so start fresh when the built file differs
  ["tools", JSON.stringify(builtOverrides)],
  { tags: [TOOLS_TAG], revalidate: 3600 }
);

export const getLiveOverrides = cache(async (): Promise<ToolOverrides> => {
  // A build uses the file from its own commit
  if (building) return builtOverrides;
  try {
    return await readSaved();
  } catch (e) {
    console.error("[tools] using the built-in list:", e);
    return builtOverrides;
  }
});

export const getAllTools = cache(
  async (): Promise<ManagedTool[]> => applyToolOverrides(await getLiveOverrides())
);

/** Tools shown on the site, without hidden ones. */
export async function getTools(): Promise<Tool[]> {
  return (await getAllTools()).filter((t) => !t.hidden);
}

/** A tool by slug, hidden or not. */
export async function getTool(slug: string): Promise<ManagedTool> {
  const tool = (await getAllTools()).find((t) => t.slug === slug);
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
}

/** For a tool's own page: sends visitors to the homepage while it's hidden. */
export async function getVisibleTool(slug: string): Promise<ManagedTool> {
  const tool = await getTool(slug);
  // Temporary redirect, so search engines keep the address
  if (tool.hidden) redirect("/");
  return tool;
}
