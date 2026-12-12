import { cn } from "@/lib/utils";

interface GaugeProps {
  label: string;
  /** Which pillar color to use. */
  pillar: "life" | "theology";
  value: number;
  /** True while some dimensions on this axis are unscored. */
  provisional?: boolean;
}

/**
 * 0-15 sub-score bar with the paper's thresholds marked at 5 and 10. The three
 * bands (0-5, 6-10, 11-15) are labeled so the meaning never depends on color.
 */
export function Gauge({ label, pillar, value, provisional }: GaugeProps) {
  const pct = (value / 15) * 100;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium">{label}</span>
        <span className="font-mono text-sm tabular-nums">
          <span className="text-xl font-semibold">{value}</span>
          <span className="text-muted-foreground"> / 15</span>
          {provisional ? <span className="sr-only"> (provisional)</span> : null}
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={15}
        aria-valuenow={value}
        className="relative h-3 overflow-hidden rounded-full bg-muted ring-1 ring-border ring-inset"
      >
        {/* Threshold bands */}
        <div aria-hidden className="absolute inset-y-0 left-[33.333%] w-px bg-foreground/30" />
        <div aria-hidden className="absolute inset-y-0 left-[66.667%] w-px bg-foreground/30" />
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-500 ease-out",
            pillar === "life" ? "bg-life" : "bg-theology",
            provisional && "opacity-60",
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div aria-hidden className="relative mt-1 h-4 text-[11px] text-muted-foreground">
        <span className="absolute left-0">0</span>
        <span className="absolute left-[33.333%] -translate-x-1/2">5</span>
        <span className="absolute left-[66.667%] -translate-x-1/2">10</span>
        <span className="absolute right-0">15</span>
      </div>
    </div>
  );
}
