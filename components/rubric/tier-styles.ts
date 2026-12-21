import { type TierId } from "@allegoricallife/rubric";

/**
 * Full class names per tier so Tailwind can see them statically. Colored text
 * only uses the AA-safe `-text` tokens; solid fills pair `-fill` with `-on-fill`.
 */
export const TIER_STYLES: Record<
  TierId,
  { fill: string; text: string; border: string; dot: string; ring: string; zoneVar: string }
> = {
  "1": {
    fill: "bg-tier-1-fill text-tier-1-on-fill",
    text: "text-tier-1-text",
    border: "border-tier-1",
    dot: "bg-tier-1",
    ring: "ring-tier-1",
    zoneVar: "var(--tier-1)",
  },
  "2": {
    fill: "bg-tier-2-fill text-tier-2-on-fill",
    text: "text-tier-2-text",
    border: "border-tier-2",
    dot: "bg-tier-2",
    ring: "ring-tier-2",
    zoneVar: "var(--tier-2)",
  },
  "3A": {
    fill: "bg-tier-3a-fill text-tier-3a-on-fill",
    text: "text-tier-3a-text",
    border: "border-tier-3a",
    dot: "bg-tier-3a",
    ring: "ring-tier-3a",
    zoneVar: "var(--tier-3a)",
  },
  "3B": {
    fill: "bg-tier-3b-fill text-tier-3b-on-fill",
    text: "text-tier-3b-text",
    border: "border-tier-3b",
    dot: "bg-tier-3b",
    ring: "ring-tier-3b",
    zoneVar: "var(--tier-3b)",
  },
  "4": {
    fill: "bg-tier-4-fill text-tier-4-on-fill",
    text: "text-tier-4-text",
    border: "border-tier-4",
    dot: "bg-tier-4",
    ring: "ring-tier-4",
    zoneVar: "var(--tier-4)",
  },
};
