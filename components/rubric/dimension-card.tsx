"use client";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { useId } from "react";

import { RUBRIC } from "@/lib/rubric/rubric";
import type { DepthDimension, Dimension, Level } from "@/lib/rubric/types";
import { cn } from "@/lib/utils";

interface DimensionCardProps {
  dimension: Dimension | DepthDimension;
  value: Level | null;
  onChange: (value: Level | null) => void;
}

/** Four small bars; the first `level + 1` are filled. A non-color severity cue. */
function LevelMeter({ level }: { level: Level }) {
  return (
    <span aria-hidden className="flex items-end gap-0.5">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn(
            "w-1 rounded-[1px] bg-current",
            i === 0 && "h-1.5",
            i === 1 && "h-2",
            i === 2 && "h-2.5",
            i === 3 && "h-3",
            i > level && "opacity-25",
          )}
        />
      ))}
    </span>
  );
}

/**
 * One rubric dimension. All four levels are shown with the paper's wording so
 * nothing is hidden behind hover; picking one fills that tile. Built on a Radix
 * radio group, so arrow keys move the selection and screen readers announce
 * "n of 4".
 */
export function DimensionCard({ dimension, value, onChange }: DimensionCardProps) {
  const labelId = useId();
  const pillar =
    dimension.axis === "horizontal" ? "life" : dimension.axis === "vertical" ? "theology" : "depth";

  return (
    <section
      aria-labelledby={labelId}
      className={cn(
        "rounded-xl border bg-card p-4 shadow-xs sm:p-5 print:break-inside-avoid",
        value !== null && "border-foreground/25",
      )}
    >
      <header className="mb-3 flex items-start gap-3">
        <span
          aria-hidden
          className={cn(
            "mt-0.5 inline-flex h-6 min-w-9 shrink-0 items-center justify-center rounded-md px-1.5 font-mono text-xs font-semibold",
            pillar === "life" && "bg-life-fill text-life-on-fill",
            pillar === "theology" && "bg-theology-fill text-theology-on-fill",
            pillar === "depth" && "bg-foreground text-background",
          )}
        >
          {dimension.id}
        </span>
        <div className="min-w-0">
          <h3 id={labelId} className="font-serif text-lg leading-snug font-semibold">
            {dimension.name}
          </h3>
          <p className="text-sm text-muted-foreground">{dimension.question}</p>
        </div>
      </header>

      <RadioGroupPrimitive.Root
        value={value === null ? "" : String(value)}
        onValueChange={(v) => onChange(Number(v) as Level)}
        aria-labelledby={labelId}
        className="grid gap-2 sm:grid-cols-2"
      >
        {RUBRIC.levels.map((level) => {
          const selected = value === level.value;
          return (
            <RadioGroupPrimitive.Item
              key={level.value}
              value={String(level.value)}
              className={cn(
                "group flex flex-col gap-1.5 rounded-lg border p-3 text-left transition-colors outline-none",
                "hover:bg-accent focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                !selected && "border-input",
                selected && pillar === "life" && "border-life bg-life-tint",
                selected && pillar === "theology" && "border-theology bg-theology-tint",
                selected && pillar === "depth" && "border-foreground bg-muted",
              )}
            >
              <span className="flex items-center gap-2 text-sm font-semibold">
                <span
                  aria-hidden
                  className={cn(
                    "inline-flex size-5 shrink-0 items-center justify-center rounded-full border text-xs",
                    !selected && "border-muted-foreground text-muted-foreground",
                    selected && pillar === "life" && "border-life-fill bg-life-fill text-life-on-fill",
                    selected &&
                      pillar === "theology" &&
                      "border-theology-fill bg-theology-fill text-theology-on-fill",
                    selected && pillar === "depth" && "border-foreground bg-foreground text-background",
                  )}
                >
                  {level.value}
                </span>
                <span>{level.label}</span>
                <span
                  className={cn(
                    "ml-auto",
                    pillar === "life" && "text-life-text",
                    pillar === "theology" && "text-theology-text",
                  )}
                >
                  <LevelMeter level={level.value} />
                </span>
              </span>
              <span className="text-[13px] leading-snug text-muted-foreground group-data-[state=checked]:text-foreground">
                {dimension.levels[level.value]}
              </span>
            </RadioGroupPrimitive.Item>
          );
        })}
      </RadioGroupPrimitive.Root>

      {value !== null ? (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="mt-2 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline print:hidden"
        >
          Clear
        </button>
      ) : null}
    </section>
  );
}
