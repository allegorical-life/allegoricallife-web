import { describe, expect, it } from "vitest";

import { buildSnapshotJson, buildSnapshotMarkdown, SNAPSHOT_SCHEMA } from "@/lib/rubric/export";
import { PRESETS } from "@/lib/rubric/presets";
import { DIMENSIONS, RUBRIC } from "@/lib/rubric/rubric";
import { emptyScores } from "@/lib/rubric/score";
import {
  buildQuery,
  decodeScores,
  encodeScores,
  LABEL_MAX,
  parseState,
  sanitizeLabel,
} from "@/lib/rubric/url-state";

describe("rubric data", () => {
  it("has 10 dimensions: 5 horizontal then 5 vertical, 4 levels each", () => {
    expect(DIMENSIONS).toHaveLength(10);
    expect(DIMENSIONS.slice(0, 5).every((d) => d.axis === "horizontal")).toBe(true);
    expect(DIMENSIONS.slice(5).every((d) => d.axis === "vertical")).toBe(true);
    for (const d of DIMENSIONS) {
      expect(d.levels).toHaveLength(4);
      expect(d.levels.every((l) => l.length > 0)).toBe(true);
    }
  });

  it("floor rules point at V1, V3 and H3", () => {
    expect(RUBRIC.floorRules.map((r) => r.dimension).sort()).toEqual(["H3", "V1", "V3"]);
  });

  it("defines the five tiers with responses", () => {
    expect(RUBRIC.tiers.map((t) => t.id)).toEqual(["1", "2", "3A", "3B", "4"]);
    expect(RUBRIC.tiers.every((t) => t.response.length > 0)).toBe(true);
  });
});

describe("URL state", () => {
  it("round-trips every preset", () => {
    for (const p of PRESETS) {
      const encoded = encodeScores(p.scores);
      expect(encoded).toMatch(/^[0-3]{10}$/);
      expect(decodeScores(encoded)).toEqual(p.scores);
    }
  });

  it("round-trips partially answered state using '-'", () => {
    const partial = { ...emptyScores(), H2: 1 as const, V5: 3 as const };
    expect(encodeScores(partial)).toBe("-1-------3");
    expect(decodeScores("-1-------3")).toEqual(partial);
  });

  it.each([
    [null],
    [undefined],
    [""],
    ["123"],
    ["01234567890"],
    ["000000000"],
    ["0000000004"],
    ["00000000x0"],
    ["0000 00000"],
    ["<script>aa"],
  ])("rejects malformed input %j", (input) => {
    expect(decodeScores(input as string | null | undefined)).toBeNull();
  });

  it("falls back to empty scores for a malformed link", () => {
    const state = parseState(new URLSearchParams("v=1.2&s=garbage"));
    expect(state.scores).toEqual(emptyScores());
  });

  it("builds a query that parses back to the same state", () => {
    const scores = PRESETS[0].scores;
    const query = buildQuery({ scores, label: "My agent system" });
    const state = parseState(new URLSearchParams(query));
    expect(state.scores).toEqual(scores);
    expect(state.label).toBe("My agent system");
    expect(state.version).toBe(RUBRIC.version);
  });

  it("sanitizes labels: control characters, whitespace and length", () => {
    expect(sanitizeLabel("  a\u0000b\n\tc  ")).toBe("a b c");
    expect(sanitizeLabel("x".repeat(500))).toHaveLength(LABEL_MAX);
    expect(sanitizeLabel(null)).toBe("");
  });

  it("omits the label parameter when empty", () => {
    expect(buildQuery({ scores: emptyScores(), label: "   " })).not.toContain("n=");
  });
});

describe("exports", () => {
  const preset = PRESETS.find((p) => p.id === "alignment-faking")!;
  const generatedAt = new Date("2026-12-11T12:00:00Z");

  it("JSON snapshot carries scores, tiers, floor rules and the disclaimer", () => {
    const json = buildSnapshotJson({ scores: preset.scores, label: "Lab eval", generatedAt });
    expect(json.schema).toBe(SNAPSHOT_SCHEMA);
    expect(json.rubricVersion).toBe(RUBRIC.version);
    expect(json.generatedAt).toBe("2026-12-11T12:00:00.000Z");
    expect(json.totals).toEqual({ horizontal: 2, vertical: 9 });
    expect(json.tierByTotals).toBe("2");
    expect(json.tier).toBe("3B");
    expect(json.raisedByFloorRule).toBe(true);
    expect(json.disclaimer).toBe(RUBRIC.disclaimer);
    expect(json.floorRules.filter((r) => r.triggered)).toHaveLength(2);
  });

  it("Markdown snapshot includes the disclaimer, result, floor rule and every dimension", () => {
    const md = buildSnapshotMarkdown({ scores: preset.scores, label: "Lab eval", generatedAt });
    expect(md).toContain(RUBRIC.disclaimer);
    expect(md).toContain("## Result: Tier 3B, Sovereignty (scheming) hazard");
    expect(md).toContain("Floor rules");
    for (const d of DIMENSIONS) expect(md).toContain(`${d.id}. ${d.name}`);
  });

  it("Markdown escapes pipes and markup in the label", () => {
    const md = buildSnapshotMarkdown({
      scores: preset.scores,
      label: "a|b <b>x</b> *y*",
      generatedAt,
    });
    expect(md.split("\n")[0]).toBe("# Audit Snapshot: a|b \\<b\\>x\\</b\\> \\*y\\*");
  });
});
