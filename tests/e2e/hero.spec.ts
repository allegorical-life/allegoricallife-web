import { expect, test, type Browser, type Page } from "@playwright/test";

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** Worst WCAG contrast between `ink` and any pixel of a background-only screenshot inside `box`. */
async function worstContrast(
  browser: Browser,
  png: Buffer,
  box: { x: number; y: number; w: number; h: number },
  ink: number[],
) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.setContent("<canvas id=c></canvas>");
  const worst = await page.evaluate(
    async ({ b64, box, ink }) => {
      const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
      const L = (r: number, g: number, b: number) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const cv = document.getElementById("c") as HTMLCanvasElement;
      cv.width = img.width;
      cv.height = img.height;
      const g = cv.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(img, 0, 0);
      const x0 = Math.max(0, Math.floor(box.x));
      const y0 = Math.max(0, Math.floor(box.y));
      const d = g.getImageData(x0, y0, Math.min(img.width - x0, Math.ceil(box.w)), Math.min(img.height - y0, Math.ceil(box.h))).data;
      const li = L(ink[0], ink[1], ink[2]);
      let worst = 99;
      for (let i = 0; i < d.length; i += 16) {
        const lb = L(d[i], d[i + 1], d[i + 2]);
        const [hi, lo] = li > lb ? [li, lb] : [lb, li];
        worst = Math.min(worst, (hi + 0.05) / (lo + 0.05));
      }
      return worst;
    },
    { b64: png.toString("base64"), box, ink },
  );
  await ctx.close();
  return worst;
}

const bg = (page: Page) => page.getByTestId("hero-background");

test.describe("hero background", () => {
  test("is decorative: hidden from assistive tech and never blocks the pointer", async ({ page }) => {
    await page.goto("/");
    await expect(bg(page)).toHaveAttribute("aria-hidden", "true");
    expect(await bg(page).evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
    // The page's controls still work through it.
    await page.getByRole("link", { name: /Score a system with the rubric/ }).click();
    await expect(page).toHaveURL(/\/rubric$/);
  });

  test("renders the colonies and a branching network", async ({ page }) => {
    await page.goto("/");
    expect(await bg(page).locator(".hero-colony").count()).toBe(3);
    expect(await bg(page).locator("path.hero-branch").count()).toBeGreaterThanOrEqual(60);
    expect(await bg(page).locator("circle.hero-node").count()).toBeGreaterThan(20);
  });

  test("grows once on load, then holds: only the slow colony drift keeps moving", async ({ page }) => {
    await page.goto("/");
    const running = await page.evaluate(
      () => document.querySelector(".hero-bg")!.getAnimations({ subtree: true }).filter((a) => (a as CSSAnimation).animationName === "hero-grow").length,
    );
    expect(running).toBeGreaterThanOrEqual(60);
    // Growth, tips and the colonies' bloom are all one-shot; the drift is the only loop.
    await page.waitForFunction(
      () =>
        document
          .querySelector(".hero-bg")!
          .getAnimations({ subtree: true })
          .filter((a) => (a as CSSAnimation).animationName !== "hero-drift")
          .every((a) => a.playState === "finished"),
      undefined,
      { timeout: 20_000 },
    );
    // Only the slow colony drift keeps going.
    const stillRunning = await page.evaluate(() =>
      document.querySelector(".hero-bg")!.getAnimations({ subtree: true }).filter((a) => a.playState === "running").map((a) => (a as CSSAnimation).animationName),
    );
    expect(new Set(stillRunning)).toEqual(new Set(["hero-drift"]));
  });

  test("reduced motion: nothing moves, and the network is fully grown", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const animations = await page.evaluate(() => document.querySelector(".hero-bg")!.getAnimations({ subtree: true }).length);
    expect(animations).toBe(0);
    const offsets = await bg(page).locator("path.hero-branch").evaluateAll((els) => els.map((el) => getComputedStyle(el).strokeDashoffset));
    expect(new Set(offsets)).toEqual(new Set(["0px"]));
    const nodeOpacity = await bg(page).locator("circle.hero-node").first().evaluate((el) => getComputedStyle(el).opacity);
    expect(nodeOpacity).toBe("1");
  });

  test("the copy sits on smoky glass: translucent, blurred and framed", async ({ page }) => {
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      const glass = await page.locator(".hero-copy").evaluate((el) => {
        const s = getComputedStyle(el, "::before");
        return { filter: s.backdropFilter, bg: s.backgroundColor, border: s.borderTopWidth, z: s.zIndex };
      });
      expect(glass.filter, scheme).toContain("blur(");
      const alpha = Number(/\/\s*([\d.]+)\)/.exec(glass.bg)?.[1] ?? 1);
      expect(alpha, `${scheme} panel opacity`).toBeGreaterThan(0.2);
      expect(alpha, `${scheme} panel opacity`).toBeLessThan(0.7);
      expect(glass.border).toBe("1px");
      expect(glass.z).toBe("-1");
    }
  });

  test("the glass hugs the text column instead of the full page width", async ({ page }) => {
    await page.goto("/");
    const w = await page.locator(".hero-copy").evaluate((el) => el.getBoundingClientRect().width);
    expect(w).toBeLessThanOrEqual(704.5); // max-w-[44rem]
  });

  test("is not printed", async ({ page }) => {
    await page.goto("/");
    await page.emulateMedia({ media: "print" });
    await expect(bg(page)).toBeHidden();
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`${scheme}: text stays AA-legible over the animation at every stage, even with the blur off`, async ({ browser }) => {
      test.setTimeout(60_000);
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: scheme });
      const page = await ctx.newPage();
      await page.goto("/");
      // Screenshot only the background: hide the copy but keep its glass. The blur is
      // switched off too, so this is the worst case for any browser that does not render it.
      await page.addStyleTag({
        content:
          ".hero-copy > *, main > section > a { visibility: hidden !important } .hero-copy::before { backdrop-filter: none !important; -webkit-backdrop-filter: none !important }",
      });
      const boxes = await page.evaluate(() => {
        const q = (sel: string) => {
          const r = document.querySelector(sel)!.getBoundingClientRect();
          return { x: r.x, y: r.y, w: r.width, h: r.height };
        };
        return { h1: q("main h1"), muted: q("main section p.max-w-2xl"), eyebrow: q("main section p.mb-5") };
      });
      const ink = scheme === "light"
        ? { h1: hex("#18181b"), muted: hex("#52525b") }
        : { h1: hex("#f4f4f5"), muted: hex("#a1a1aa") };
      const t0 = Date.now();
      let h1 = 99;
      let small = 99;
      for (const t of [1.5, 5, 10]) {
        const wait = t * 1000 - (Date.now() - t0);
        if (wait > 0) await page.waitForTimeout(wait);
        const shot = await page.screenshot();
        h1 = Math.min(h1, await worstContrast(browser, shot, boxes.h1, ink.h1));
        small = Math.min(small, await worstContrast(browser, shot, boxes.muted, ink.muted), await worstContrast(browser, shot, boxes.eyebrow, ink.muted));
      }
      await ctx.close();
      expect(h1, "headline (large text needs 3:1)").toBeGreaterThanOrEqual(4.5);
      expect(small, "paragraph and eyebrow (small text needs 4.5:1)").toBeGreaterThanOrEqual(4.5);
    });
  }
});
