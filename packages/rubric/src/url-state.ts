import { EMPTY_DEPTH } from "./depth";
import { CURRENT_VERSION, DEPTH, resolveVersion } from "./rubric";
import { emptyScores } from "./score";
import type { DepthState, Level, RubricVersion, ScoringMode, Scores } from "./types";
import { DIMENSION_IDS } from "./types";

/**
 * Shareable state lives entirely in the URL; nothing is stored server-side.
 *
 *   ?v=1.3.1&s=2223223222&d=33&fs=f&m=i&n=Label
 *
 * `s` is ten characters in H1..H5, V1..V5 order: a digit 0-3, or `-` for a
 * dimension that has not been scored yet. `v` is the rubric version the
 * scores were made against. `n` is an optional label (max 60 characters).
 * Since 1.3.1 there are also, all optional: `d` (D1 and D2, two characters like
 * `s`), `fs` (feral-condition status) and `m` (scoring mode). A `v=1.2` link
 * stays 1.2 and ignores them.
 */
export const LABEL_MAX = 60;

export interface UrlState {
  scores: Scores;
  label: string;
  /** Rubric version in the URL, or null when absent. */
  version: string | null;
  /** The version the scores are shown and exported under. */
  rubricVersion: RubricVersion;
  depth: DepthState;
  mode: ScoringMode | null;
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

function decodeLevel(ch: string | undefined): Level | null {
  return ch && /^[0-3]$/.test(ch) ? (Number(ch) as Level) : null;
}

function decodeDepth(params: URLSearchParams): DepthState {
  const raw = params.get("d");
  const d = raw && /^[0-3-]{2}$/.test(raw) ? raw : "--";
  return {
    d1: decodeLevel(d[0]),
    d2: decodeLevel(d[1]),
    status: DEPTH.statuses.find((s) => s.code === params.get("fs"))?.id ?? null,
  };
}

export function parseState(params: URLSearchParams): UrlState {
  const version = params.get("v");
  const rubricVersion = resolveVersion(version);
  const hasDepth = rubricVersion !== "1.2";
  return {
    scores: decodeScores(params.get("s")) ?? emptyScores(),
    label: sanitizeLabel(params.get("n")),
    version,
    rubricVersion,
    depth: hasDepth ? decodeDepth(params) : EMPTY_DEPTH,
    mode: hasDepth ? (DEPTH.modes.find((m) => m.code === params.get("m"))?.id ?? null) : null,
  };
}

export function buildQuery(state: {
  scores: Scores;
  label?: string;
  version?: RubricVersion;
  depth?: DepthState;
  mode?: ScoringMode | null;
}): string {
  const version = state.version ?? CURRENT_VERSION;
  const params = new URLSearchParams();
  params.set("v", version);
  params.set("s", encodeScores(state.scores));
  if (version !== "1.2") {
    const { d1, d2, status } = state.depth ?? EMPTY_DEPTH;
    if (d1 !== null || d2 !== null) params.set("d", `${d1 ?? "-"}${d2 ?? "-"}`);
    if (status) params.set("fs", DEPTH.statuses.find((s) => s.id === status)!.code);
    if (state.mode) params.set("m", DEPTH.modes.find((m) => m.id === state.mode)!.code);
  }
  const label = sanitizeLabel(state.label);
  if (label) params.set("n", label);
  return params.toString();
}
