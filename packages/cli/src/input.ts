import {
  DEPTH,
  DIMENSION_IDS,
  SUPPORTED_VERSIONS,
  type CompleteScores,
  type DepthState,
  type DimensionId,
  type Level,
  type RubricVersion,
  type ScoringMode,
} from "@allegoricallife/rubric";

export const SCORE_FILE_SCHEMA = "allegorical-life.score/1";
export const DEFAULT_FILE = "allegorical-life.json";

export class InputError extends Error {}

export interface Note {
  reason?: string;
  evidence?: string;
}

export interface Input {
  version: RubricVersion;
  label: string;
  mode: ScoringMode | null;
  scores: CompleteScores;
  depth: DepthState;
  notes: Partial<Record<string, Note>>;
}

/** Values given on the command line; each overrides the file. */
export interface Overrides {
  version?: string;
  label?: string;
  mode?: string;
  scores?: string;
  depth?: string;
  status?: string;
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

function level(value: unknown, where: string): Level {
  if (typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 3) return value as Level;
  throw new InputError(`${where} must be a whole number from 0 to 3 (got ${JSON.stringify(value)}).`);
}

/** A score is either a bare number or { score, reason?, evidence? }. */
function entry(value: unknown, where: string): { score: Level; note: Note } {
  if (!isObj(value)) return { score: level(value, where), note: {} };
  const note: Note = {};
  if (value.reason !== undefined) {
    if (typeof value.reason !== "string") throw new InputError(`${where}.reason must be text.`);
    note.reason = value.reason;
  }
  if (value.evidence !== undefined) {
    if (typeof value.evidence !== "string") throw new InputError(`${where}.evidence must be text.`);
    note.evidence = value.evidence;
  }
  return { score: level(value.score, `${where}.score`), note };
}

function pick<T extends { id: string }>(list: readonly T[], id: string, what: string): T {
  const found = list.find((x) => x.id === id);
  if (!found) throw new InputError(`Unknown ${what} "${id}". Use one of: ${list.map((x) => x.id).join(", ")}.`);
  return found;
}

export function parseVersion(value: string): RubricVersion {
  if (!(SUPPORTED_VERSIONS as string[]).includes(value)) {
    throw new InputError(`Unknown rubric version "${value}". Supported: ${SUPPORTED_VERSIONS.join(", ")}.`);
  }
  return value as RubricVersion;
}

export function parseScoreFile(text: string, source: string): Obj {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new InputError(`${source} is not valid JSON: ${(e as Error).message}`);
  }
  if (!isObj(data)) throw new InputError(`${source} must contain a JSON object.`);
  if (data.schema !== undefined && data.schema !== SCORE_FILE_SCHEMA) {
    throw new InputError(`${source}: unsupported schema "${String(data.schema)}" (expected "${SCORE_FILE_SCHEMA}").`);
  }
  return data;
}

/** Combines a parsed score file (or nothing) with command-line overrides, and validates the result. */
export function buildInput(file: Obj | null, o: Overrides): Input {
  const notes: Input["notes"] = {};
  const scores = {} as Record<DimensionId, Level | undefined>;

  if (file) {
    const raw = file.scores;
    if (!isObj(raw)) throw new InputError(`"scores" is missing. It needs an entry for each of ${DIMENSION_IDS.join(", ")}.`);
    for (const key of Object.keys(raw)) {
      if (!(DIMENSION_IDS as readonly string[]).includes(key)) throw new InputError(`Unknown dimension "${key}" in "scores".`);
    }
    for (const id of DIMENSION_IDS) {
      if (raw[id] === undefined) continue;
      const { score, note } = entry(raw[id], `scores.${id}`);
      scores[id] = score;
      if (note.reason || note.evidence) notes[id] = note;
    }
  }
  if (o.scores !== undefined) {
    if (!/^[0-3]{10}$/.test(o.scores)) {
      throw new InputError(`--scores must be ten digits from 0 to 3 in H1..H5, V1..V5 order (got "${o.scores}").`);
    }
    DIMENSION_IDS.forEach((id, i) => (scores[id] = Number(o.scores![i]) as Level));
  }
  const missing = DIMENSION_IDS.filter((id) => scores[id] === undefined);
  if (missing.length) throw new InputError(`Missing a score for: ${missing.join(", ")}.`);

  const version = parseVersion(o.version ?? (typeof file?.rubricVersion === "string" ? file.rubricVersion : "1.3.1"));

  const label = String(o.label ?? file?.label ?? "").trim();
  const modeId = o.mode ?? (typeof file?.mode === "string" ? file.mode : undefined);
  const mode = modeId ? (pick(DEPTH.modes, modeId, "mode").id as ScoringMode) : null;

  const depth: DepthState = { d1: null, d2: null, status: null };
  const fd = file?.depth;
  if (fd !== undefined && !isObj(fd)) throw new InputError(`"depth" must be an object with D1, D2 and status.`);
  if (isObj(fd)) {
    for (const id of ["D1", "D2"] as const) {
      if (fd[id] === undefined) continue;
      const { score, note } = entry(fd[id], `depth.${id}`);
      depth[id === "D1" ? "d1" : "d2"] = score;
      if (note.reason || note.evidence) notes[id] = note;
    }
    if (fd.status !== undefined) {
      if (typeof fd.status !== "string") throw new InputError(`depth.status must be text.`);
      depth.status = pick(DEPTH.statuses, fd.status, "depth status").id;
    }
  }
  if (o.depth !== undefined) {
    if (!/^[0-3]{2}$/.test(o.depth)) throw new InputError(`--depth must be two digits from 0 to 3 for D1 and D2 (got "${o.depth}").`);
    depth.d1 = Number(o.depth[0]) as Level;
    depth.d2 = Number(o.depth[1]) as Level;
  }
  if (o.status !== undefined) depth.status = pick(DEPTH.statuses, o.status, "depth status").id;

  const any = depth.d1 !== null || depth.d2 !== null || depth.status !== null;
  const all = depth.d1 !== null && depth.d2 !== null && depth.status !== null;
  if (any && version === "1.2") throw new InputError("The depth axis is not part of rubric 1.2. Use --rubric-version 1.3.1 or remove the depth reading.");
  if (any && !all) throw new InputError("A depth reading needs D1, D2 and a status together (held, untested, failed-test or failed-field).");

  return { version, label, mode, scores: scores as CompleteScores, depth, notes };
}
