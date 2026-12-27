"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { HeroConfig } from "@/lib/hero";
import { cn } from "@/lib/utils";

/**
 * Pictures beside the homepage headline. Slides by itself, and stops while the
 * pointer or keyboard focus is on it, when the visitor presses pause, or if
 * their device asks for less motion.
 */
export function HeroSlider({ slides, autoplay, seconds }: HeroConfig) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(autoplay);
  const [held, setHeld] = useState(false);
  const count = slides.length;
  const running = playing && !held && count > 1;

  useEffect(() => {
    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setActive((i) => (i + 1) % count), seconds * 1000);
    return () => clearTimeout(timer);
  }, [running, active, count, seconds]);

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="What the tools do"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={(e) => setHeld(e.target.matches(":focus-visible"))}
      onBlur={() => setHeld(false)}
    >
      <div className="relative aspect-[13/14] overflow-hidden">
        {slides.map((slide, i) => {
          // 0 = showing, count - 1 = just left, anything else waits on the right
          const offset = (i - active + count) % count;
          const leaving = count > 1 && offset === count - 1;
          return (
            <div
              key={`${i}-${slide.image}`}
              aria-hidden={offset !== 0}
              className={cn(
                "absolute inset-0 motion-reduce:transition-none",
                (offset === 0 || leaving) && "transition-transform duration-700 ease-in-out",
                offset === 0 ? "translate-x-0" : leaving ? "-translate-x-full" : "translate-x-full"
              )}
            >
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                sizes="480px"
                className={cn("object-contain", slide.darkImage && "dark:hidden")}
              />
              {slide.darkImage && (
                <Image
                  src={slide.darkImage}
                  alt={slide.alt}
                  fill
                  sizes="480px"
                  className="hidden object-contain dark:block"
                />
              )}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="mt-4 flex items-center justify-center gap-1">
          {slides.map((slide, i) => (
            <button
              key={`${i}-${slide.image}`}
              type="button"
              aria-label={`Show picture ${i + 1} of ${count}`}
              aria-current={i === active ? "true" : undefined}
              onClick={() => setActive(i)}
              className="group grid h-6 min-w-6 cursor-pointer place-items-center rounded-full"
            >
              <span
                className={cn(
                  "h-2 rounded-full transition-all",
                  i === active ? "w-6 bg-brand" : "w-2 bg-muted-foreground/40 group-hover:bg-muted-foreground"
                )}
              />
            </button>
          ))}
          {autoplay && (
            <button
              type="button"
              aria-label={playing ? "Pause the pictures" : "Play the pictures"}
              onClick={() => setPlaying((p) => !p)}
              className="ml-1 grid h-6 w-6 cursor-pointer place-items-center rounded-full text-muted-foreground hover:text-foreground"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
