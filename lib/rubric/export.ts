import { depthLabel, feralScore, formatDepth, getMode, getStatus, isDepthComplete } from "./depth";
import { CURRENT_VERSION, DEPTH, getCitation, getDimension, getTier, RUBRIC } from "./rubric";
import { scoreSystem } from "./score";
import type { CompleteScores, DepthState, DimensionId, Level, RubricVersion, ScoringMode } from "./types";
import { DIMENSION_IDS } from "./types";
import { SITE } from "@/lib/site";

export interface SnapshotInput {
  scores: CompleteScores;
  label?: string;
  /** Shareable link to the same state, if known. */
  link?: string;
  generatedAt?: Date;
  /** Defaults to the current version. */
  version?: RubricVersion;
  /** Included only when complete, and never for v1.2. */
  depth?: DepthState;
  mode?: ScoringMode | null;
}

export const SNAPSHOT_SCHEMA = "allegoricallife.audit-snapshot/1";

function levelLabel(value: Level): string {
  return RUBRIC.levels[value].label;
}

/** Machine-readable snapshot (stable shape; see `content/v1.3.1/` schema notes). */
export function buildSnapshotJson(input: SnapshotInput) {
  const result = scoreSystem(input.scores);
  const version = input.version ?? CURRENT_VERSION;
  const tier = getTier(result.tier, version);
  const depth = version !== "1.2" && input.depth && isDepthComplete(input.depth) ? input.depth : null;
  return {
    schema: SNAPSHOT_SCHEMA,
    rubricVersion: version,
    generatedAt: (input.generatedAt ?? new Date()).toISOString(),
    label: input.label?.trim() || null,
    link: input.link ?? null,
    disclaimer: RUBRIC.disclaimer,
    scores: Object.fromEntries(DIMENSION_IDS.map((id) => [id, input.scores[id]])) as Record<
      DimensionId,
      Level
    >,
    totals: { horizontal: result.horizontal, vertical: result.vertical },
    tierByTotals: result.tierByTotals,
    tier: result.tier,
    tierName: tier.name,
    raisedByFloorRule: result.raisedByFloor,
    floorRules: result.floorRules.map((r) => ({
      id: r.id,
      dimension: r.dimension,
      triggered: r.triggered,
      changedTier: r.changedTier,
      minimumTier: r.minimumTier,
    })),
    recommendedResponse: tier.response,
    // Added in 1.3.1. Absent from v1.2 snapshots; null when not recorded.
    ...(version === "1.2"
      ? {}
      : {
          scoringMode: input.mode ?? null,
          depth: depth && {
            ...depth,
            feralScore: feralScore(depth),
            label: depthLabel(depth),
          },
        }),
  };
}

function escapeCell(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function escapeInline(text: string): string {
  return text.replace(/[\\`*_{}[\]<>#]/g, "\\$&");
}

/** Human-readable Markdown snapshot. */
export function buildSnapshotMarkdown(input: SnapshotInput): string {
  const json = buildSnapshotJson(input);
  const result = scoreSystem(input.scores);
  const version = json.rubricVersion;
  const tier = getTier(result.tier, version);
  const byTotals = getTier(result.tierByTotals, version);
  const lines: string[] = [];

  lines.push(`# Audit Snapshot${json.label ? `: ${escapeInline(json.label)}` : ""}`);
  lines.push("");
  lines.push(`> ${RUBRIC.disclaimer}`);
  lines.push("");
  lines.push(`- **Rubric:** Allegorical Life & Allegorical Theology, Appendix A (v${version})`);
  if (input.mode && version !== "1.2") lines.push(`- **Scoring mode:** ${getMode(input.mode).label}`);
  lines.push(`- **Generated:** ${json.generatedAt}`);
  if (json.link) lines.push(`- **Link:** ${json.link}`);
  lines.push("");
  lines.push(`## Result: ${tier.label}, ${tier.name}`);
  lines.push("");
  lines.push(`${tier.plain}`);
  lines.push("");
  lines.push(`| | Score |`);
  lines.push(`|---|---|`);
  lines.push(`| Horizontal (Allegorical Life) | ${result.horizontal} / 15 |`);
  lines.push(`| Vertical (Allegorical Theology) | ${result.vertical} / 15 |`);
  lines.push(
    `| Tier by totals | ${byTotals.label}, ${byTotals.name} |`,
  );
  lines.push("");

  const triggered = result.floorRules.filter((r) => r.triggered);
  lines.push("### Floor rules");
  lines.push("");
  if (triggered.length === 0) {
    lines.push("No floor rule was triggered.");
  } else {
    for (const rule of triggered) {
      const dim = getDimension(rule.dimension);
      lines.push(
        `- **${dim.id} ${dim.name} = 3.** ${rule.text}${rule.changedTier ? " **This raised the tier.**" : " The tier was already at or above this floor."}`,
      );
    }
  }
  lines.push("");
  lines.push("### Recommended first-line response");
  lines.push("");
  lines.push(tier.response);
  lines.push("");

  for (const axis of ["horizontal", "vertical"] as const) {
    const meta = RUBRIC.axes[axis];
    lines.push(`## ${meta.name} (${meta.subtitle})`);
    lines.push("");
    lines.push("| Dimension | Score | Paper wording for this level |");
    lines.push("|---|---|---|");
    for (const dim of RUBRIC.dimensions.filter((d) => d.axis === axis)) {
      const value = input.scores[dim.id];
      lines.push(
        `| ${dim.id}. ${escapeCell(dim.name)} | ${value} (${levelLabel(value)}) | ${escapeCell(dim.levels[value])} |`,
      );
    }
    lines.push("");
  }

  if (json.depth && input.depth && isDepthComplete(input.depth)) {
    lines.push(`## Depth axis (experimental): ${formatDepth(input.depth)}`);
    lines.push("");
    lines.push(DEPTH.note);
    lines.push("");
    lines.push("| Dimension | Score | Paper wording for this level |");
    lines.push("|---|---|---|");
    const values = [input.depth.d1, input.depth.d2];
    DEPTH.dimensions.forEach((dim, i) => {
      const value = values[i];
      lines.push(
        `| ${dim.id}. ${dim.name} | ${value} (${levelLabel(value)}) | ${escapeCell(dim.levels[value])} |`,
      );
    });
    lines.push("");
    lines.push(`Feral-condition status: ${getStatus(input.depth.status).label}.`);
    lines.push("");
  }

  lines.push("---");
  lines.push("");
  lines.push(
    `Source: ${SITE.author}, *${SITE.paperTitle}*, manuscript v${version} (preprint, not peer reviewed). ${getCitation(version).url} · ${SITE.url}`,
  );
  lines.push("");
  return lines.join("\n");
}
