"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** Slices 1–4 are checked for color blindness in both modes; 5 is "Other". */
export type SliceColor = 1 | 2 | 3 | 4 | 5;

export interface Slice {
  name: string;
  count: number;
  color: SliceColor;
}

const STROKE: Record<SliceColor, string> = {
  1: "stroke-[#e0591a] dark:stroke-[#e76624]",
  2: "stroke-[#257de0] dark:stroke-[#338ced]",
  3: "stroke-[#00b894] dark:stroke-[#00a888]",
  4: "stroke-[#6a4ce2] dark:stroke-[#9887ef]",
  5: "stroke-[#a39b92] dark:stroke-[#6f675f]",
};
const FILL: Record<SliceColor, string> = {
  1: "bg-[#e0591a] dark:bg-[#e76624]",
  2: "bg-[#257de0] dark:bg-[#338ced]",
  3: "bg-[#00b894] dark:bg-[#00a888]",
  4: "bg-[#6a4ce2] dark:bg-[#9887ef]",
  5: "bg-[#a39b92] dark:bg-[#6f675f]",
};

const RADIUS = 40;
const LENGTH = 2 * Math.PI * RADIUS;
const GAP = 1.5;

function percent(count: number, total: number): string {
  const p = (count / total) * 100;
  return p > 0 && p < 1 ? "<1%" : `${Math.round(p)}%`;
}

/** Ring-shaped pie chart. The list beside it names every slice, so color is never the only clue. */
export function PieChart({ slices, unit, empty }: { slices: Slice[]; unit: string; empty: string }) {
  const [active, setActive] = useState<string | null>(null);
  const shown = slices.filter((s) => s.count > 0);
  const total = shown.reduce((n, s) => n + s.count, 0);
  if (total === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;

  const focus = shown.find((s) => s.name === active);
  const arcs = shown.map((slice, i) => ({
    slice,
    start: (shown.slice(0, i).reduce((n, s) => n + s.count, 0) / total) * LENGTH,
    size: (slice.count / total) * LENGTH,
  }));

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4" onMouseLeave={() => setActive(null)}>
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
          {arcs.map(({ slice, start, size }) => {
            const visible = shown.length === 1 ? size : Math.max(size - GAP, 0.8);
            return (
              <circle
                key={slice.name}
                cx="50"
                cy="50"
                r={RADIUS}
                fill="none"
                strokeWidth="15"
                strokeDasharray={`${visible} ${LENGTH - visible}`}
                strokeDashoffset={-start}
                className={cn("transition-opacity", STROKE[slice.color], focus && focus !== slice && "opacity-30")}
                onMouseEnter={() => setActive(slice.name)}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-xl font-bold tabular-nums leading-tight">
            {focus ? percent(focus.count, total) : total.toLocaleString("en")}
          </span>
          <span className="max-w-20 truncate text-xs text-muted-foreground">{focus ? focus.name : unit}</span>
        </div>
      </div>

      <ul className="min-w-40 flex-1 space-y-0.5">
        {shown.map((slice) => (
          <li
            key={slice.name}
            onMouseEnter={() => setActive(slice.name)}
            className={cn("flex items-center gap-2.5 rounded px-2 py-1.5 text-sm", focus === slice && "bg-muted")}
          >
            <span className={cn("h-2.5 w-2.5 shrink-0 rounded-sm", FILL[slice.color])} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate" title={slice.name}>{slice.name}</span>
            <span className="text-muted-foreground tabular-nums">{percent(slice.count, total)}</span>
            <span className="min-w-8 text-right font-medium tabular-nums">{slice.count.toLocaleString("en")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
