import data from "@/content/v1.2/rubric.json";

import type { Dimension, DimensionId, RubricData, Tier, TierId } from "./types";

export const RUBRIC = data as unknown as RubricData;

export const DIMENSIONS: readonly Dimension[] = RUBRIC.dimensions;

export const HORIZONTAL_DIMENSIONS = DIMENSIONS.filter((d) => d.axis === "horizontal");
export const VERTICAL_DIMENSIONS = DIMENSIONS.filter((d) => d.axis === "vertical");

const dimensionById = new Map(DIMENSIONS.map((d) => [d.id, d]));
const tierById = new Map(RUBRIC.tiers.map((t) => [t.id, t]));

export function getDimension(id: DimensionId): Dimension {
  const d = dimensionById.get(id);
  if (!d) throw new Error(`Unknown dimension ${id}`);
  return d;
}

export function getTier(id: TierId): Tier {
  const t = tierById.get(id);
  if (!t) throw new Error(`Unknown tier ${id}`);
  return t;
}

/** Display order and a coarse severity rank (3A and 3B are siblings). */
export const TIER_ORDER: readonly TierId[] = ["1", "2", "3A", "3B", "4"];
export const TIER_RANK: Record<TierId, number> = { "1": 0, "2": 1, "3A": 2, "3B": 2, "4": 3 };

/** CSS token suffix for a tier (`--tier-3a`, `bg-tier-3a-fill`, ...). */
export function tierToken(id: TierId): "1" | "2" | "3a" | "3b" | "4" {
  return id.toLowerCase() as "1" | "2" | "3a" | "3b" | "4";
}
