"use client";

import { useState } from "react";

export interface DayValue {
  day: string;
  value: number;
}

function label(day: string, long = false) {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    ...(long && { weekday: "short" }),
  });
}

/** Round the top of the scale up to a tidy number (4, 6, 8, 10, 20, 30 …) */
function niceMax(max: number): number {
  if (max <= 4) return 4;
  const power = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 3, 4, 6, 8, 10].map((n) => n * power).find((n) => n >= max)!;
}

/** One bar per day, with the value on hover or keyboard focus. */
export function DailyChart({ data, unit }: { data: DayValue[]; unit: string }) {
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(...data.map((d) => d.value)));
  const every = Math.ceil(data.length / 5);

  return (
    <figure>
      <div className="flex gap-2">
        <div className="flex h-40 w-8 shrink-0 flex-col justify-between text-right text-xs tabular-nums text-muted-foreground" aria-hidden>
          <span className="-translate-y-1/2">{top.toLocaleString("en")}</span>
          <span>{(top / 2).toLocaleString("en")}</span>
          <span className="translate-y-1/2">0</span>
        </div>
        <div className="relative h-40 flex-1 border-b">
          <div className="absolute inset-x-0 top-0 border-t border-dashed opacity-60" />
          <div className="absolute inset-x-0 top-1/2 border-t border-dashed opacity-60" />
          <div className="absolute inset-0 flex" onMouseLeave={() => setActive(null)}>
            {data.map((d, i) => (
              <button
                key={d.day}
                type="button"
                aria-label={`${label(d.day, true)}: ${d.value} ${unit}`}
                className="group flex h-full min-w-0 flex-1 cursor-default items-end justify-center px-px outline-none"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(i)}
              >
                <span
                  className="block w-full max-w-6 rounded-t-sm bg-brand transition-opacity group-focus-visible:ring-2 group-focus-visible:ring-ring"
                  style={{
                    height: d.value ? `max(2px, ${(d.value / top) * 100}%)` : 0,
                    opacity: active === null || active === i ? 1 : 0.45,
                  }}
                />
              </button>
            ))}
          </div>
          {active !== null && data[active] && (
            <div
              className="pointer-events-none absolute -top-2 z-10 -translate-y-full whitespace-nowrap rounded-md border bg-popover px-2.5 py-1.5 text-xs shadow-md"
              style={{
                left: `${((active + 0.5) / data.length) * 100}%`,
                transform: `translate(${active < data.length / 3 ? "0" : active > (data.length * 2) / 3 ? "-100%" : "-50%"}, -100%)`,
              }}
            >
              <span className="font-semibold tabular-nums">{data[active].value.toLocaleString("en")}</span> {unit}
              <span className="ml-2 text-muted-foreground">{label(data[active].day, true)}</span>
            </div>
          )}
        </div>
      </div>
      <div className="ml-10 mt-1.5 flex text-xs text-muted-foreground" aria-hidden>
        {data.map((d, i) => (
          <span key={d.day} className="min-w-0 flex-1 text-center">
            {(data.length - 1 - i) % every === 0 && (
              <span className="inline-block whitespace-nowrap" style={{ marginInline: "-2rem" }}>
                {label(d.day)}
              </span>
            )}
          </span>
        ))}
      </div>
    </figure>
  );
}
