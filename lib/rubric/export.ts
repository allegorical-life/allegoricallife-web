import { getDimension, getTier, RUBRIC } from "./rubric";
import { scoreSystem } from "./score";
import type { CompleteScores, DimensionId, Level } from "./types";
import { DIMENSION_IDS } from "./types";

export interface SnapshotInput {
  scores: CompleteScores;
  label?: string;
  /** Shareable link to the same state, if known. */
  link?: string;
  generatedAt?: Date;
}

export const SNAPSHOT_SCHEMA = "allegoricallife.audit-snapshot/1";

function levelLabel(value: Level): string {
  return RUBRIC.levels[value].label;
}

/** Machine-readable snapshot (stable shape; see `content/v1.2/` schema notes). */
export function buildSnapshotJson(input: SnapshotInput) {
  const result = scoreSystem(input.scores);
  const tier = getTier(result.tier);
  return {
    schema: SNAPSHOT_SCHEMA,
    rubricVersion: RUBRIC.version,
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
  const tier = getTier(result.tier);
  const lines: string[] = [];

  lines.push(`# Audit Snapshot${json.label ? `: ${escapeInline(json.label)}` : ""}`);
  lines.push("");
  lines.push(`> ${RUBRIC.disclaimer}`);
  lines.push("");
  lines.push(`- **Rubric:** Allegorical Life & Allegorical Theology, Appendix A (v${RUBRIC.version})`);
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
    `| Tier by totals | ${getTier(result.tierByTotals).label}, ${getTier(result.tierByTotals).name} |`,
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

  lines.push("---");
  lines.push("");
  lines.push(
    "Source: Shenole Latimer, *Allegorical Life and Allegorical Theology: A Two-Pillar Conceptual Framework for Analyzing Autonomous Artificial Intelligence Agents*, manuscript v1.2 (preprint, not peer reviewed). https://doi.org/10.5281/zenodo.25179112 · https://allegoricallife.org",
  );
  lines.push("");
  return lines.join("\n");
}
