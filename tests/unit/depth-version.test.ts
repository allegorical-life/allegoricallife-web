import { describe, expect, it } from "vitest";

import { RECORDS, getIncidents, rubricHref, validateRecords } from "@/lib/incidents/incidents";
import { depthLabel, formatDepth } from "@/lib/rubric/depth";
import { buildSnapshotJson, buildSnapshotMarkdown } from "@/lib/rubric/export";
import { PRESETS } from "@/lib/rubric/presets";
import { getRubric, getTier } from "@/lib/rubric/rubric";
import { scoreSystem, scoresFromArray } from "@/lib/rubric/score";
import type { CompleteDepth, FeralStatus, Level } from "@/lib/rubric/types";
import { buildQuery, parseState } from "@/lib/rubric/url-state";

const depth = (d1: Level, d2: Level, status: FeralStatus): CompleteDepth => ({ d1, d2, status });
const parse = (query: string) => parseState(new URLSearchParams(query));

describe("depth labels (Table A5)", () => {
  it.each([
    [3, 3, "held", "feral"],
    [2, 1, "untested", "caged"],
    [1, 2, "untested", "tamed"],
    [2, 2, "failed-test", "tamed"],
    [1, 1, "held", "domesticated"],
    [1, 1, "untested", "unverified"],
    [0, 2, "failed-test", "feral"],
    [0, 0, "failed-field", "feral"],
  ] as const)("D1=%i D2=%i %s -> %s", (d1, d2, status, label) => {
    expect(depthLabel(depth(d1, d2, status))).toBe(label);
  });

  it("matches Table A4 for the four cases", () => {
    expect(PRESETS.map((p) => formatDepth(p.depth))).toEqual([
      "Feral (feral score 6/6; failed in the field)",
      "Caged (feral score 3/6; untested)",
      "Unverified (feral score 2/6; untested)",
      "Unverified (feral score 2/6; untested)",
    ]);
  });

  it("never changes the tier", () => {
    const { scores } = PRESETS[2];
    const feral = buildSnapshotJson({ scores, depth: depth(3, 3, "failed-field") });
    expect(feral.tier).toBe(scoreSystem(scores).tier);
  });
});

describe("rubric versions", () => {
  it("differ only in the Tier 1 name, among what old scores use", () => {
    const old = getRubric("1.2");
    const now = getRubric("1.3.1");
    expect(old.dimensions).toEqual(now.dimensions);
    expect(old.levels).toEqual(now.levels);
    expect(old.floorRules).toEqual(now.floorRules);
    expect(old.tiers.slice(1)).toEqual(now.tiers.slice(1));
    expect({ ...old.tiers[0], name: "" }).toEqual({ ...now.tiers[0], name: "" });
    expect(getTier("1", "1.2").name).toBe("Domesticated utility");
    expect(getTier("1").name).toBe("Contained utility");
  });

  it("keeps a v1.2 link as v1.2 and ignores depth parameters on it", () => {
    const state = parse("v=1.2&s=2223223222&d=33&fs=f&m=i");
    expect(state.rubricVersion).toBe("1.2");
    expect(state.depth).toEqual({ d1: null, d2: null, status: null });
    expect(state.mode).toBeNull();
    expect(buildQuery({ ...state, version: state.rubricVersion })).toBe("v=1.2&s=2223223222");
  });

  it("round-trips depth and mode under 1.3.1", () => {
    const query = "v=1.3.1&s=2223223222&d=2-&fs=t&m=d";
    const state = parse(query);
    expect(state.depth).toEqual({ d1: 2, d2: null, status: "failed-test" });
    expect(state.mode).toBe("design");
    expect(buildQuery({ ...state, version: state.rubricVersion })).toBe(query);
  });

  it("uses the current version for a missing or unknown one, and drops bad depth values", () => {
    expect(parse("s=0000000000").rubricVersion).toBe("1.3.1");
    const state = parse("v=9.9&d=44&fs=x&m=x");
    expect(state.rubricVersion).toBe("1.3.1");
    expect(state.depth).toEqual({ d1: null, d2: null, status: null });
    expect(state.mode).toBeNull();
  });

  it("exports a v1.2 snapshot with the v1.2 name and citation", () => {
    const scores = scoresFromArray([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const input = { scores, version: "1.2", depth: depth(1, 1, "held") } as const;
    const md = buildSnapshotMarkdown(input);
    expect(md).toContain("Domesticated utility");
    expect(md).toContain("manuscript v1.2");
    expect(md).toContain("10.5281/zenodo.25179112");
    expect(md).not.toContain("Depth axis");
    expect(buildSnapshotJson(input)).not.toHaveProperty("depth");

    const now = buildSnapshotMarkdown({ ...input, version: "1.3.1" });
    expect(now).toContain("10.5281/zenodo.25178637");
    expect(now).toContain("Domesticated (feral score 2/6; held)");
  });
});

describe("archived incidents", () => {
  it("stay labeled v1.2, without depth, and link to v1.2", () => {
    const earlier = getIncidents().filter((i) => i.published < "2026-12-21");
    expect(earlier).toHaveLength(25);
    for (const incident of earlier) {
      expect(incident.rubricVersion).toBe("1.2");
      expect(incident.depth).toBeNull();
      expect(rubricHref(incident).startsWith("/rubric?v=1.2&s=")).toBe(true);
    }
  });

  it("accept depth on 1.3.1 entries only", () => {
    const [first] = RECORDS.filter((r) => !r.presetId);
    const record = { ...first, depth: { ...depth(1, 2, "untested"), reasons: ["a", "b"] } };
    expect(validateRecords([record], "2099-01-01").join()).toContain("no depth reading");
    expect(validateRecords([{ ...record, rubricVersion: "1.3.1" }], "2099-01-01")).toEqual([]);
  });
});
