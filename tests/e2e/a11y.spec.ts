import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ROUTES = [
  "/",
  "/rubric",
  // A scored state exercises selected tiles, gauges, floor callouts and the matrix.
  "/rubric?v=1.2&s=0100131311&n=Axe",
  "/rubric?v=1.3.1&s=0100131311&d=21&fs=u&m=a&n=Axe",
  "/rubric/compare",
  "/incidents/sakana-ai-scientist",
  "/paper",
  "/quick-start",
  "/developers",
  "/provenance",
  "/about",
  "/design-system",
];

for (const scheme of ["light", "dark"] as const) {
  test.describe(`axe, ${scheme} mode`, () => {
    test.use({ colorScheme: scheme });

    for (const route of ROUTES) {
      test(`${route} has no WCAG A/AA violations`, async ({ page }) => {
        await page.goto(route);
        await page.waitForLoadState("networkidle");
        if (scheme === "dark") await expect(page.locator("html")).toHaveClass(/dark/);
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        const summary = results.violations.map(
          (v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s)\n  ${v.nodes.slice(0, 3).map((n) => n.target.join(" ") + " :: " + (n.failureSummary ?? "").split("\n").slice(0, 3).join(" ")).join("\n  ")}`,
        );
        expect(summary, summary.join("\n")).toEqual([]);
      });
    }
  });
}
