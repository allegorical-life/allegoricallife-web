import { describe, expect, it } from "vitest";

import { RECORDS, getIncidents, rubricHref, validateRecords } from "@/lib/incidents/incidents";
import type { CompleteDepth, FeralStatus, Level } from "@allegoricallife/rubric";

const depth = (d1: Level, d2: Level, status: FeralStatus): CompleteDepth => ({ d1, d2, status });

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
