import { expect, test } from "@playwright/test";

const ROUTES = [
  "/",
  "/rubric",
  "/rubric?v=1.2&s=0100131311",
  "/rubric?v=1.3.1&s=0100131311&d=21&fs=u&m=a",
  "/rubric/compare",
  "/incidents/sakana-ai-scientist",
  "/paper",
  "/quick-start",
  "/developers",
  "/provenance",
  "/about",
  "/design-system",
];

for (const width of [320, 375, 768]) {
  test.describe(`${width}px wide`, () => {
    test.use({ viewport: { width, height: 800 } });

    for (const route of ROUTES) {
      test(`${route} does not scroll the page sideways`, async ({ page }) => {
        await page.goto(route);
        await page.waitForLoadState("networkidle");
        const overflow = await page.evaluate(() => {
          const doc = document.documentElement;
          const wide: string[] = [];
          if (doc.scrollWidth > doc.clientWidth) {
            // Name the widest offenders to make failures actionable.
            for (const el of Array.from(document.body.querySelectorAll("*"))) {
              const r = el.getBoundingClientRect();
              if (r.right > doc.clientWidth + 1 && r.width > 0) {
                wide.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} right=${Math.round(r.right)}`);
                if (wide.length >= 5) break;
              }
            }
          }
          return { sideways: doc.scrollWidth > doc.clientWidth, wide };
        });
        expect(overflow.wide, JSON.stringify(overflow)).toEqual([]);
        expect(overflow.sideways).toBe(false);
      });
    }
  });
}
