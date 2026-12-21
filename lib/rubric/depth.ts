/**
 * The experimental depth axis (paper v1.3.1, Table A5). It is reported beside
 * the tier and never changes it, so nothing here feeds into `scoreSystem`.
 */
import { DEPTH } from "./rubric";
import type { CompleteDepth, DepthLabel, DepthState, ScoringMode } from "./types";

export const EMPTY_DEPTH: DepthState = { d1: null, d2: null, status: null };

export function isDepthComplete(depth: DepthState): depth is CompleteDepth {
  return depth.d1 !== null && depth.d2 !== null && depth.status !== null;
}

export function isDepthEmpty(depth: DepthState): boolean {
  return depth.d1 === null && depth.d2 === null && depth.status === null;
}

export function feralScore(depth: CompleteDepth): number {
  return depth.d1 + depth.d2;
}

export function depthLabel(depth: CompleteDepth): DepthLabel {
  const score = feralScore(depth);
  if (score === 6) return "feral";
  if (score >= 3) return depth.d1 > depth.d2 ? "caged" : "tamed";
  if (depth.status === "held") return "domesticated";
  return depth.status === "untested" ? "unverified" : "feral";
}

export function getStatus(id: CompleteDepth["status"]) {
  return DEPTH.statuses.find((s) => s.id === id)!;
}

export function getMode(id: ScoringMode) {
  return DEPTH.modes.find((m) => m.id === id)!;
}

/** For example "Tamed (feral score 3/6; untested)". */
export function formatDepth(depth: CompleteDepth): string {
  const label = DEPTH.labels[depthLabel(depth)].label;
  return `${label} (feral score ${feralScore(depth)}/6; ${getStatus(depth.status).label.toLowerCase()})`;
}
