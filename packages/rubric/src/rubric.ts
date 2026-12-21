import previous from "./data/rubric-v1.2.json";
import current from "./data/rubric-v1.3.1.json";
import { DOIS } from "./citation";

import type { DepthData, Dimension, DimensionId, RubricData, RubricVersion, Tier, TierId } from "./types";

/** The current rubric. */
export const RUBRIC = current as unknown as RubricData & { depth: DepthData };
export const CURRENT_VERSION = RUBRIC.version as RubricVersion;
export const DEPTH = RUBRIC.depth;

/**
 * Every version a link or an archived score can name. The dimensions, levels,
 * thresholds and floor rules are identical across them (a unit test checks
 * this), so only names and citations are looked up by version.
 */
const VERSIONS: Record<RubricVersion, { data: RubricData; doi: string }> = {
  "1.2": { data: previous as unknown as RubricData, doi: DOIS["1.2"] },
  "1.3.1": { data: RUBRIC, doi: DOIS["1.3.1"] },
};

/** Every version this package can score under, oldest first. */
export const SUPPORTED_VERSIONS = Object.keys(VERSIONS) as RubricVersion[];

export function isSupportedVersion(version: string | null): version is RubricVersion {
  return version !== null && Object.hasOwn(VERSIONS, version);
}

/** The version to score against: the one named, or the current one if it is absent or unknown. */
export function resolveVersion(version: string | null | undefined): RubricVersion {
  return isSupportedVersion(version ?? null) ? (version as RubricVersion) : CURRENT_VERSION;
}

export function getRubric(version: RubricVersion = CURRENT_VERSION): RubricData {
  return VERSIONS[version].data;
}

/** What to cite for scores made under a version. */
export function getCitation(version: RubricVersion = CURRENT_VERSION): { doi: string; url: string } {
  const { doi } = VERSIONS[version];
  return { doi, url: `https://doi.org/${doi}` };
}

export const DIMENSIONS: readonly Dimension[] = RUBRIC.dimensions;

export const HORIZONTAL_DIMENSIONS = DIMENSIONS.filter((d) => d.axis === "horizontal");
export const VERTICAL_DIMENSIONS = DIMENSIONS.filter((d) => d.axis === "vertical");

const dimensionById = new Map(DIMENSIONS.map((d) => [d.id, d]));

export function getDimension(id: DimensionId): Dimension {
  const d = dimensionById.get(id);
  if (!d) throw new Error(`Unknown dimension ${id}`);
  return d;
}

export function getTier(id: TierId, version?: RubricVersion): Tier {
  const t = getRubric(version).tiers.find((tier) => tier.id === id);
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
