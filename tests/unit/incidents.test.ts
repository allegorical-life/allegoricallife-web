import { describe, expect, it } from "vitest";

import { LAST_REVIEWED, RECORDS, getIncidents, validateRecords } from "@/lib/incidents/incidents";

describe("incident archive", () => {
  it("has a sound data file", () => {
    expect(validateRecords(RECORDS, LAST_REVIEWED)).toEqual([]);
  });

  it("lists newest first and takes paper cases' scores from Table A4", () => {
    const incidents = getIncidents();
    const dates = incidents.map((i) => i.date);
    expect(dates).toEqual([...dates].sort().reverse());

    const hf = incidents.find((i) => i.presetId === "hf-incident")!;
    expect(hf.result.tier).toBe("4");
    expect(hf.confidence).toBeNull();
  });

  it("reports bad records", () => {
    const [first] = RECORDS.filter((r) => !r.presetId);
    const bad = { ...first, scores: "9", sources: [] };
    const problems = validateRecords([bad, bad], LAST_REVIEWED).join("\n");
    expect(problems).toContain("duplicate id");
    expect(problems).toContain("ten digits");
    expect(problems).toContain("accepted outlet");
  });
});
