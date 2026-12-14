import data from "@/content/incidents/incidents.json";
import allowed from "@/content/incidents/sources.json";
import { PRESETS, getPreset } from "@/lib/rubric/presets";
import { RUBRIC } from "@/lib/rubric/rubric";
import { scoreSystem } from "@/lib/rubric/score";
import type { CompleteScores, ScoreResult } from "@/lib/rubric/types";
import { DIMENSION_IDS } from "@/lib/rubric/types";
import { decodeScores, encodeScores } from "@/lib/rubric/url-state";

export const SETTINGS = ["deployed", "evaluation", "research"] as const;
export type Setting = (typeof SETTINGS)[number];
export type Confidence = "low" | "medium" | "high";

export interface Source {
  outlet: string;
  title: string;
  url: string;
  date: string;
  kind: "news" | "primary";
  archiveUrl?: string;
}

/** One entry as stored in content/incidents/incidents.json. */
export interface IncidentRecord {
  id: string;
  date: string;
  /** The day the entry was added to the archive. */
  published: string;
  /** The day of the last substantive change, if any. */
  updated?: string;
  title: string;
  setting: Setting;
  summary: string;
  sources: Source[];
  rubricVersion: string;
  /** A Table A4 case: scores and notes come from the paper, not from this file. */
  presetId?: string;
  scores?: string;
  reasons?: string[];
  confidence?: Confidence;
}

export interface Incident extends Omit<IncidentRecord, "scores" | "reasons" | "confidence"> {
  scores: CompleteScores;
  reasons: readonly string[];
  /** Null when the paper scored the case. */
  confidence: Confidence | null;
  result: ScoreResult;
}

export const ARCHIVE_START = "2024-01-01";
export const LAST_REVIEWED: string = data.lastReviewed;
export const RECORDS = data.incidents as unknown as IncidentRecord[];
export const ACCEPTED_OUTLETS: readonly string[] = allowed.outlets;

function completeScores(encoded: string | undefined): CompleteScores | null {
  const scores = decodeScores(encoded);
  if (!scores || DIMENSION_IDS.some((id) => scores[id] === null)) return null;
  return scores as CompleteScores;
}

/** Problems with the data file, as readable messages. Empty when it is sound. */
export function validateRecords(records: readonly IncidentRecord[], lastReviewed: string): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  const isDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));

  for (const r of records) {
    const fail = (message: string) => problems.push(`${r.id}: ${message}`);
    if (!/^[a-z0-9-]+$/.test(r.id)) fail("id must be lowercase letters, digits and hyphens");
    if (seen.has(r.id)) fail("duplicate id");
    seen.add(r.id);
    if (!isDate(r.date) || r.date < ARCHIVE_START || r.date > lastReviewed) {
      fail(`date must be between ${ARCHIVE_START} and lastReviewed`);
    }
    if (!isDate(r.published ?? "") || r.published < r.date) fail("needs a published date, not before date");
    if (r.updated && (!isDate(r.updated) || r.updated < r.published)) fail("bad updated date");
    if (!SETTINGS.includes(r.setting)) fail("unknown setting");
    if (!r.title || !r.summary) fail("title and summary are required");
    if (r.rubricVersion !== RUBRIC.version) fail(`scored against rubric ${r.rubricVersion}`);
    if (!r.sources.some((s) => s.kind === "news" && ACCEPTED_OUTLETS.includes(s.outlet))) {
      fail("needs a news source from an accepted outlet");
    }
    for (const s of r.sources) {
      if (!s.url.startsWith("https://")) fail(`source link is not https: ${s.url}`);
      if (s.archiveUrl && !s.archiveUrl.startsWith("https://")) fail("archive link is not https");
      if (!isDate(s.date) || s.date > lastReviewed) fail(`bad source date: ${s.date}`);
    }
    if (r.presetId) {
      if (!getPreset(r.presetId)) fail(`unknown presetId ${r.presetId}`);
      if (r.scores || r.reasons || r.confidence) fail("a presetId entry takes its scores from the paper");
    } else {
      if (!completeScores(r.scores)) fail("scores must be ten digits from 0 to 3");
      if (r.reasons?.length !== DIMENSION_IDS.length || r.reasons.some((x) => !x)) {
        fail("needs one reason per dimension");
      }
      if (!["low", "medium", "high"].includes(r.confidence ?? "")) fail("needs a confidence");
    }
  }
  return problems;
}

function resolve(record: IncidentRecord): Incident {
  const preset = record.presetId ? PRESETS.find((p) => p.id === record.presetId) : undefined;
  const scores = preset?.scores ?? completeScores(record.scores);
  if (!scores) throw new Error(`Incident ${record.id} has no usable scores`);
  return {
    ...record,
    scores,
    reasons: preset?.notes ?? record.reasons ?? [],
    confidence: preset ? null : (record.confidence ?? null),
    result: scoreSystem(scores),
  };
}

/** Every incident with its computed tier, newest first. */
export function getIncidents(): Incident[] {
  return RECORDS.map(resolve).sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}

export function getIncident(id: string): Incident | undefined {
  return getIncidents().find((i) => i.id === id);
}

export const SETTING_LABEL: Record<Setting, string> = {
  deployed: "Deployed",
  evaluation: "Evaluation",
  research: "Research",
};

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function incidentPath(id: string): string {
  return `/incidents/${id}`;
}

export const FEED_PATH = "/incidents/feed.xml";

export function rubricHref(incident: Incident): string {
  const name = encodeURIComponent(incident.title.slice(0, 60));
  return `/rubric?v=${RUBRIC.version}&s=${encodeScores(incident.scores)}&n=${name}`;
}
