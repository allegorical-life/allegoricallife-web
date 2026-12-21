import {
  DEPTH,
  PAPER,
  RUBRIC,
  buildQuery,
  buildSnapshotJson,
  buildSnapshotMarkdown,
  formatDepth,
  getCitation,
  getDimension,
  getRubric,
  getTier,
  isDepthComplete,
  scoreSystem,
  type CompleteDepth,
} from "@allegoricallife/rubric";
import type { Input } from "./input";

export type Format = "text" | "json" | "markdown";

export function shareLink(input: Input): string {
  return `${PAPER.siteUrl}/rubric?${buildQuery({
    scores: input.scores,
    label: input.label,
    version: input.version,
    depth: input.depth,
    mode: input.mode,
  })}`;
}

export function evaluate(input: Input, generatedAt = new Date()) {
  const result = scoreSystem(input.scores);
  const link = shareLink(input);
  const snapshot = { scores: input.scores, label: input.label, link, generatedAt, version: input.version, depth: input.depth, mode: input.mode };
  const json = buildSnapshotJson(snapshot);
  return { result, link, snapshot, json };
}

function notesLines(input: Input): string[] {
  const out: string[] = [];
  const rubric = getRubric(input.version);
  const named = [...rubric.dimensions.map((d) => d.id as string), "D1", "D2"];
  for (const id of named) {
    const note = input.notes[id];
    if (!note) continue;
    const name = id.startsWith("D") ? `${id} ${DEPTH.dimensions.find((d) => d.id === id)?.name ?? ""}` : `${id} ${getDimension(id as never).name}`;
    out.push(`- ${name.trim()}: ${[note.reason, note.evidence && `(${note.evidence})`].filter(Boolean).join(" ")}`);
  }
  return out;
}

export function render(input: Input, format: Format, generatedAt = new Date()): string {
  const { result, link, snapshot, json } = evaluate(input, generatedAt);
  const notes = notesLines(input);
  const cite = getCitation(input.version);

  if (format === "json") {
    const withNotes = Object.keys(input.notes).length ? { notes: input.notes } : {};
    return JSON.stringify({ ...json, ...withNotes }, null, 2) + "\n";
  }

  if (format === "markdown") {
    let md = buildSnapshotMarkdown(snapshot).trimEnd();
    if (notes.length) md += `\n\n## Reasons and evidence\n\n${notes.join("\n")}`;
    return `${md}\n\nCite: ${cite.url}\n`;
  }

  const tier = getTier(result.tier, input.version);
  const lines: string[] = [];
  lines.push(`Allegorical Life rubric v${input.version}${input.label ? `: ${input.label}` : ""}`);
  lines.push("");
  lines.push(`Result: ${tier.label}, ${tier.name}`);
  lines.push(`  Horizontal (Allegorical Life)     ${result.horizontal} / 15`);
  lines.push(`  Vertical (Allegorical Theology)   ${result.vertical} / 15`);
  const byTotals = getTier(result.tierByTotals, input.version);
  if (result.raisedByFloor) lines.push(`  Raised by a floor rule from ${byTotals.label} (${byTotals.name})`);
  for (const r of result.floorRules.filter((f) => f.triggered)) {
    lines.push(`  Floor rule: ${r.dimension} = 3, so at least Tier ${r.minimumTier}${r.changedTier ? " (changed the tier)" : ""}`);
  }
  if (isDepthComplete(input.depth) && input.version !== "1.2") {
    lines.push("");
    lines.push(`Depth (experimental, never changes the tier): ${formatDepth(input.depth as CompleteDepth)}`);
  }
  lines.push("");
  lines.push(`Recommended response: ${tier.response}`);
  if (notes.length) lines.push("", "Reasons and evidence:", ...notes);
  lines.push("", `Share link: ${link}`, `Cite: ${cite.url}`, "", RUBRIC.disclaimer);
  return lines.join("\n") + "\n";
}

export function renderLevels(version: Input["version"]): string {
  const rubric = getRubric(version);
  const lines = [`Allegorical Life rubric v${version}: score each dimension 0 to 3`, ""];
  for (const l of RUBRIC.levels) lines.push(`  ${l.value} ${l.label}: ${l.definition}`);
  for (const axis of ["horizontal", "vertical"] as const) {
    lines.push("", axis === "horizontal" ? "Horizontal: Allegorical Life" : "Vertical: Allegorical Theology");
    for (const d of rubric.dimensions.filter((x) => x.axis === axis)) {
      lines.push("", `${d.id} ${d.name}`, `  ${d.question}`);
      d.levels.forEach((text, i) => lines.push(`  ${i}: ${text}`));
    }
  }
  if (version !== "1.2") {
    lines.push("", `Depth axis (experimental): ${DEPTH.name}`);
    for (const d of DEPTH.dimensions) {
      lines.push("", `${d.id} ${d.name}`, `  ${d.question}`);
      d.levels.forEach((text, i) => lines.push(`  ${i}: ${text}`));
    }
    lines.push("", "Status: " + DEPTH.statuses.map((s) => s.id).join(", "), "Mode: " + DEPTH.modes.map((m) => m.id).join(", "));
  }
  lines.push("", RUBRIC.disclaimer);
  return lines.join("\n") + "\n";
}
