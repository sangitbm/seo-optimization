"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import {
  type Tool,
  type ToolOverrides,
  applyToolOverrides,
  builtOverrides,
} from "@/lib/tools-data";

const ToolsContext = createContext(applyToolOverrides(builtOverrides));

/** Gives client components the same tools as the server (see lib/live-tools.ts). */
export function ToolsProvider({ overrides, children }: { overrides: ToolOverrides; children: ReactNode }) {
  const tools = useMemo(() => applyToolOverrides(overrides), [overrides]);
  return <ToolsContext.Provider value={tools}>{children}</ToolsContext.Provider>;
}

/** Tools shown on the site, without hidden ones. */
export function useTools(): Tool[] {
  const all = useContext(ToolsContext);
  return useMemo(() => all.filter((t) => !t.hidden), [all]);
}

/** A tool by slug, hidden or not. */
export function useTool(slug: string): Tool {
  const tool = useContext(ToolsContext).find((t) => t.slug === slug);
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
}
