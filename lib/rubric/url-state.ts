import { RUBRIC } from "./rubric";
import { emptyScores } from "./score";
import type { Level, Scores } from "./types";
import { DIMENSION_IDS } from "./types";

/**
 * Shareable state lives entirely in the URL; nothing is stored server-side.
 *
 *   ?v=1.2&s=2223 2... &n=Label
 *
 * `s` is ten characters in H1..H5, V1..V5 order: a digit 0-3, or `-` for a
 * dimension that has not been scored yet. `v` is the rubric version the
 * scores were made against. `n` is an optional label (max 60 characters).
 */
export const LABEL_MAX = 60;

export interface UrlState {
  scores: Scores;
  label: string;
  /** Rubric version in the URL, or null when absent. */
  version: string | null;
}

export function encodeScores(scores: Scores): string {
  return DIMENSION_IDS.map((id) => (scores[id] === null ? "-" : String(scores[id]))).join("");
}

/** Returns null for anything that is not exactly ten characters of [0-3-]. */
export function decodeScores(encoded: string | null | undefined): Scores | null {
  if (typeof encoded !== "string" || !/^[0-3-]{10}$/.test(encoded)) return null;
  const scores = emptyScores();
  DIMENSION_IDS.forEach((id, i) => {
    const ch = encoded[i];
    scores[id] = ch === "-" ? null : (Number(ch) as Level);
  });
  return scores;
}

export function sanitizeLabel(raw: string | null | undefined): string {
  if (!raw) return "";
  // Strip control characters and collapse whitespace; the label is only ever
  // rendered as text, never as HTML.
  return raw.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, LABEL_MAX);
}

export function parseState(params: URLSearchParams): UrlState {
  return {
    scores: decodeScores(params.get("s")) ?? emptyScores(),
    label: sanitizeLabel(params.get("n")),
    version: params.get("v"),
  };
}

export function buildQuery(state: { scores: Scores; label?: string }): string {
  const params = new URLSearchParams();
  params.set("v", RUBRIC.version);
  params.set("s", encodeScores(state.scores));
  const label = sanitizeLabel(state.label);
  if (label) params.set("n", label);
  return params.toString();
}

export function isCurrentVersion(version: string | null): boolean {
  return version === null || version === RUBRIC.version;
}
