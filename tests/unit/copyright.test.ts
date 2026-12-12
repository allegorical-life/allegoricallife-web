import { describe, expect, it } from "vitest";

import { copyrightYears } from "@/lib/copyright";

describe("copyrightYears", () => {
  it("shows the start year alone in the first year", () => {
    expect(copyrightYears(2026, 2026)).toBe("2026");
  });
  it("becomes a range afterwards", () => {
    expect(copyrightYears(2026, 2027)).toBe("2026 – 2027");
    expect(copyrightYears(2026, 2028)).toBe("2026 – 2028");
  });
  it("never shows a range ending before the start", () => {
    expect(copyrightYears(2026, 2020)).toBe("2026");
  });
});
