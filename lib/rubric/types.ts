export type Level = 0 | 1 | 2 | 3;
/** Rubric versions that links and archived scores can still name. */
export type RubricVersion = "1.2" | "1.3.1";
export type Axis = "horizontal" | "vertical";
export type TierId = "1" | "2" | "3A" | "3B" | "4";

export const DIMENSION_IDS = [
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "V1",
  "V2",
  "V3",
  "V4",
  "V5",
] as const;
export type DimensionId = (typeof DIMENSION_IDS)[number];

/** A (possibly incomplete) set of scores. `null` means not yet scored. */
export type Scores = Record<DimensionId, Level | null>;
/** A complete set of scores: every dimension answered. */
export type CompleteScores = Record<DimensionId, Level>;

export interface LevelInfo {
  value: Level;
  key: string;
  label: string;
  definition: string;
}

export interface Dimension {
  id: DimensionId;
  axis: Axis;
  number: number;
  name: string;
  /** Plain-language aid written for this site; not paper text. */
  question: string;
  /** The paper's wording for levels 0..3, in order. */
  levels: [string, string, string, string];
}

export interface Tier {
  id: TierId;
  label: string;
  name: string;
  plain: string;
  totals: string;
  response: string;
}

export interface FloorRuleDef {
  id: string;
  dimension: DimensionId;
  minimumTier: "3A" | "3B";
  text: string;
}

export type DepthId = "D1" | "D2";
export type FeralStatus = "held" | "untested" | "failed-test" | "failed-field";
export type DepthLabel = "domesticated" | "unverified" | "caged" | "tamed" | "feral";
export type ScoringMode = "design" | "audit" | "incident";

/** A (possibly incomplete) depth-axis reading. It never affects the tier. */
export interface DepthState {
  d1: Level | null;
  d2: Level | null;
  status: FeralStatus | null;
}
export type CompleteDepth = { [K in keyof DepthState]: NonNullable<DepthState[K]> };

export interface DepthDimension {
  id: DepthId;
  axis: "depth";
  number: number;
  name: string;
  question: string;
  levels: [string, string, string, string];
}

export interface DepthData {
  name: string;
  subtitle: string;
  plain: string;
  note: string;
  watchingNote: string;
  dimensions: DepthDimension[];
  statuses: { id: FeralStatus; code: string; label: string; definition: string }[];
  labels: Record<DepthLabel, { label: string; definition: string }>;
  modes: { id: ScoringMode; code: string; label: string; definition: string }[];
}

export interface RubricData {
  version: string;
  disclaimer: string;
  levels: LevelInfo[];
  axes: Record<Axis, { id: string; name: string; subtitle: string; plain: string }>;
  dimensions: Dimension[];
  tiers: Tier[];
  floorRules: FloorRuleDef[];
  floorRuleNote: string;
}

export interface FloorRuleResult extends FloorRuleDef {
  /** The rule's condition is met (the dimension scored 3). */
  triggered: boolean;
  /** The rule actually changed the tier relative to the totals. */
  changedTier: boolean;
}

export interface ScoreResult {
  horizontal: number;
  vertical: number;
  /** Tier from Table A3 using the two totals alone. */
  tierByTotals: TierId;
  /** Final tier after the floor rule. */
  tier: TierId;
  floorRules: FloorRuleResult[];
  /** True when a floor rule raised the tier above what totals alone give. */
  raisedByFloor: boolean;
}
