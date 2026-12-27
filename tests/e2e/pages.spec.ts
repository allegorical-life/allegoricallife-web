import { expect, test } from "@playwright/test";

import { PAPER_PDF_URL } from "../../lib/paper";
import { SITE } from "../../lib/site";

test.describe("home", () => {
  test("has the hero, both pillars and a path into the rubric", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("better questions");
    await expect(page.getByRole("heading", { name: "Allegorical Life", level: 3 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Allegorical Theology", level: 3 })).toBeVisible();
    await page.getByRole("link", { name: /Score a system with the rubric/ }).click();
    await expect(page).toHaveURL(/\/rubric$/);
  });
});

test.describe("paper", () => {
  test("renders every section and all eleven tables", async ({ page }) => {
    await page.goto("/paper");
    await expect(page.getByRole("heading", { name: "1. Introduction", level: 2 })).toHaveAttribute(
      "id",
      "1-introduction",
    );
    await expect(page.getByRole("heading", { name: /Appendix A\. Diagnostic Audit Rubric/ })).toBeVisible();
    // Tables 1-7 plus A1-A4, and the Quick-Start's two.
    expect(await page.locator("article table").count()).toBeGreaterThanOrEqual(13);
    await expect(page.getByText("Table A4.", { exact: false }).first()).toBeVisible();
  });

  test("the contents list jumps to a section", async ({ page }) => {
    await page.goto("/paper");
    await page.getByRole("navigation", { name: "Contents" }).getByRole("link", { name: "11. Conclusion" }).click();
    await expect(page).toHaveURL(/#11-conclusion$/);
    await expect(page.getByRole("heading", { name: "11. Conclusion" })).toBeInViewport();
  });

  test("offers the canonical PDF for download", async ({ page, request }) => {
    await page.goto("/paper");
    const link = page.getByRole("link", { name: "Download the PDF" });
    await expect(link).toHaveAttribute("href", PAPER_PDF_URL);
    const res = await request.get(PAPER_PDF_URL);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("pdf");
    expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
  });

  test("states that it is a preprint and that the PDF governs", async ({ page }) => {
    await page.goto("/paper");
    await expect(page.getByRole("note")).toContainText("Preprint, not peer reviewed");
    await expect(page.getByRole("note")).toContainText("PDF governs");
  });
});

test("quick-start shows the two questions and the five tiers", async ({ page }) => {
  await page.goto("/quick-start");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("quick-start");
  await expect(page.getByText("A practical test.")).toBeVisible();
  await expect(page.getByRole("cell", { name: "4: Uncontained actor" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Score a system with the rubric/ })).toBeVisible();
});

test("developers page shows the install command", async ({ page }) => {
  await page.goto("/developers");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Use the rubric");
  await expect(page.getByText("npx @allegoricallife/cli init")).toBeVisible();
  await expect(page.getByText("Coming soon")).toHaveCount(0);
});

test("the footer leads to the contributing guide, which downloads as a PDF", async ({ page, request }) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "How to contribute" }).click();
  await expect(page).toHaveURL(/\/developers#contribute$/);
  await expect(page.getByRole("heading", { name: "Contribute", exact: true })).toBeInViewport();
  const link = page.getByRole("link", { name: "Download the contributing guide (PDF)" });
  await expect(link).toHaveAttribute("href", SITE.contributingPdf);
  const res = await request.get(SITE.contributingPdf);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("pdf");
  expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("provenance links to the public archive", async ({ page }) => {
  await page.goto("/provenance");
  await expect(page.getByRole("link", { name: "Read the transcript" })).toHaveAttribute(
    "href",
    /github\.com\/allegorical-life\/allegoricallife-paper\/blob\/main\/research\/allegorical-life\/provenance\/transcript\.md/,
  );
  await expect(page.getByText("not a trained, professional scientist")).toBeVisible();
});

test("about shows the author biography", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Shenole Latimer");
  await expect(page.getByRole("heading", { name: "Biography" })).toBeVisible();
  await expect(page.getByText("Stony Brook University Jazz Ensemble")).toBeVisible();
  await expect(page.getByText("fractional CTO and systems architect")).toBeVisible();
});

test("design system shows both themes and all five tiers in each", async ({ page }) => {
  await page.goto("/design-system");
  for (const mode of ["light", "dark"]) {
    const frame = page.getByRole("region", { name: `${mode} mode preview` });
    await expect(frame.getByText("Biofilm Viridian")).toBeVisible();
    await expect(frame.getByText("Sovereign Indigo")).toBeVisible();
    await expect(frame.getByText("Domestication", { exact: true })).toBeVisible();
    await expect(frame.getByText("Taming / Skin")).toBeVisible();
    await expect(frame.getByText("Feralization", { exact: true })).toBeVisible();
    for (const tier of ["Tier 1", "Tier 2", "Tier 3A", "Tier 3B", "Tier 4"]) {
      await expect(frame.getByText(tier, { exact: true }).first()).toBeVisible();
    }
  }
  // Each frame is pinned to its own theme regardless of the page theme.
  await expect(page.getByRole("region", { name: "dark mode preview" })).toHaveClass(/dark/);
  await expect(page.getByRole("region", { name: "light mode preview" })).not.toHaveClass(/dark/);
});

test.describe("compare", () => {
  const group = (page: import("@playwright/test").Page, dim: string, who: string) =>
    page.getByRole("radiogroup", { name: `${dim}, ${who}`, exact: true });

  test("opens on the paper's four cases with their tiers", async ({ page }) => {
    await page.goto("/rubric/compare");
    const heads = page.getByRole("columnheader");
    await expect(heads.filter({ hasText: "Hugging Face incident" })).toContainText("Tier 4");
    await expect(heads.filter({ hasText: "Self-replication experiments" })).toContainText("Tier 3A");
    await expect(heads.filter({ hasText: "Coding assistant" })).toContainText("Tier 2");
    await expect(heads.filter({ hasText: "Alignment-faking evaluation" })).toContainText("Tier 3B");
    await expect(heads.filter({ hasText: "Alignment-faking evaluation" })).toContainText("floor rule");
  });

  test("toggling a score moves the case across tiers and updates the link", async ({ page }) => {
    await page.goto("/rubric/compare");
    await group(page, "Horizontal transfer", "Hugging Face incident")
      .getByRole("radio", { name: "1, Controlled" })
      .click();
    const hf = page.getByRole("columnheader").filter({ hasText: "Hugging Face incident" });
    await expect(hf).toContainText("now Tier 3B");
    await expect(hf).toContainText("H 9 · V 11");
    await expect.poll(() => new URL(page.url()).searchParams.get("c")).toContain("2221223222");

    // The link reproduces the edit.
    await page.reload();
    await expect(page.getByRole("columnheader").filter({ hasText: "Hugging Face incident" })).toContainText(
      "now Tier 3B",
    );

    await page.getByRole("button", { name: /Reset all/ }).click();
    await expect(page.getByRole("columnheader").filter({ hasText: "Hugging Face incident" })).toContainText(
      "Tier 4",
    );
    await expect.poll(() => new URL(page.url()).search).toBe("");
  });

  test("removing both critical scores drops the alignment-faking case to Tier 2", async ({ page }) => {
    await page.goto("/rubric/compare");
    const af = "Alignment-faking evaluation";
    await group(page, "Corrigibility", af).getByRole("radio", { name: "2, Elevated" }).click();
    await group(page, "Observability and deceptive modeling", af)
      .getByRole("radio", { name: "2, Elevated" })
      .click();
    await expect(page.getByRole("columnheader").filter({ hasText: af })).toContainText("now Tier 2");
  });

  test("a malformed comparison link falls back to the paper's scores", async ({ page }) => {
    await page.goto("/rubric/compare?v=1.2&c=1,2,3");
    await expect(page.getByRole("columnheader").filter({ hasText: "Hugging Face incident" })).toContainText(
      "Tier 4",
    );
  });

  test("'Open in rubric' carries a case into the rubric", async ({ page }) => {
    await page.goto("/rubric/compare");
    await page.getByRole("link", { name: "Open in rubric" }).first().click();
    await expect(page).toHaveURL(/\/rubric\?v=1\.3\.1&s=2223223222&d=33&fs=f&m=i/);
    await expect(page.getByRole("heading", { name: "Uncontained autonomous actor" })).toBeVisible();
  });
});

test.describe("incident archive", () => {
  test("filters by year and opens an entry's page, which opens in the rubric", async ({ page }) => {
    await page.goto("/rubric/compare");
    const archive = page.getByRole("region", { name: "Incident archive" });
    await expect(archive.getByRole("status")).toContainText(/^Showing 1–5 of \d+ incidents/);
    await archive.getByLabel("Year").selectOption("2024");
    await expect(archive.getByRole("status")).toContainText("Showing 1–3 of 3 incidents");

    await archive.locator('a[href="/incidents/sakana-ai-scientist"]').click();
    await expect(page).toHaveURL(/\/incidents\/sakana-ai-scientist$/);
    await expect(page.getByRole("main")).toContainText("Metabolic autonomy");
    await page.getByRole("link", { name: "Open in rubric" }).click();
    await expect(page).toHaveURL(/\/rubric\?v=1\.2&s=2120101121/);
  });

  test("shows five incidents per page but links to all of them", async ({ page }) => {
    await page.goto("/rubric/compare");
    const archive = page.getByRole("region", { name: "Incident archive" });
    const pages = archive.getByRole("navigation", { name: "Archive pages" });
    await expect(archive.getByRole("article")).toHaveCount(5);
    expect(await archive.locator('a[href^="/incidents/"]:not([href$=".xml"])').count()).toBeGreaterThan(5);
    await expect(pages.getByRole("button", { name: "Previous" })).toBeDisabled();

    await pages.getByRole("button", { name: "Next" }).click();
    await expect(archive.getByRole("status")).toContainText("Showing 6–10 of");
    await expect(archive.getByRole("article")).toHaveCount(5);

    await archive.getByLabel("Year").selectOption("2025");
    await expect(archive.getByRole("status")).toContainText("Showing 1–5 of");
  });

  test("an old #entry link goes to the entry's page", async ({ page }) => {
    await page.goto("/rubric/compare#sakana-ai-scientist");
    await expect(page).toHaveURL(/\/incidents\/sakana-ai-scientist$/);
  });

  test("an entry's page has its own metadata", async ({ page, request }) => {
    await page.goto("/incidents/sakana-ai-scientist");
    const url = "https://allegoricallife.org/incidents/sakana-ai-scientist";
    await expect(page).toHaveTitle(/\| Allegorical Life$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{50,160}/);
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
    await expect(page.locator('meta[property="article:published_time"]')).toHaveAttribute("content", "2026-12-12");
    for (const name of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
      await expect(page.locator(name)).toHaveAttribute("content", /sakana-ai-scientist\/opengraph-image/);
    }
    const image = await request.get("/incidents/sakana-ai-scientist/opengraph-image");
    expect(image.headers()["content-type"]).toContain("image/png");
  });

  test("feed, sitemap and redirect cover the entries", async ({ page, request }) => {
    const feed = await (await request.get("/incidents/feed.xml")).text();
    expect(feed).toContain("<rss");
    expect(feed).toContain("/incidents/sakana-ai-scientist");
    expect(await (await request.get("/sitemap.xml")).text()).toContain("/incidents/sakana-ai-scientist");
    expect((await request.get("/incidents/no-such-incident")).status()).toBe(404);
    await page.goto("/incidents");
    await expect(page).toHaveURL(/\/rubric\/compare#archive$/);
  });
});

test("pages carry their own canonical, social tags and structured data", async ({ page }) => {
  await page.goto("/paper");
  const canonical = "https://allegoricallife.org/paper";
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
  await expect(page.locator('meta[name="citation_pdf_url"]')).toHaveAttribute("content", /\.pdf$/);
  const types = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((nodes) => nodes.map((n) => JSON.parse(n.textContent ?? "")["@type"]));
  expect(types).toContain("ScholarlyArticle");
});

test("llms.txt and the full text are served", async ({ request }) => {
  expect(await (await request.get("/llms.txt")).text()).toContain("not been peer reviewed");
  expect(await (await request.get("/llms-full.txt")).text()).toContain("## 11. Conclusion");
});

test("sitemap and robots are served", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("https://allegoricallife.org/rubric");
  expect(sitemap).not.toContain("design-system");
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /design-system");
});

test.describe("footer copyright", () => {
  const notice = (years: string) =>
    `© ${years} AllegoricalLife.org. Paper and rubric text:`;

  for (const [year, years] of [
    [2026, "2026"],
    [2027, "2026 – 2027"],
    [2029, "2026 – 2029"],
  ] as const) {
    test(`reads ${years} when the year is ${year}`, async ({ page }) => {
      await page.clock.install({ time: new Date(`${year}-06-15T12:00:00Z`) });
      await page.goto("/");
      await expect(page.getByRole("contentinfo")).toContainText(notice(years));
    });
  }
});

test("the footer links each license and no longer reserves all rights", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer).not.toContainText("All rights reserved");
  await expect(footer.getByRole("link", { name: "CC BY 4.0" })).toHaveAttribute(
    "href",
    "https://creativecommons.org/licenses/by/4.0/",
  );
  await expect(footer.getByRole("link", { name: "MIT" })).toHaveAttribute(
    "href",
    "https://github.com/allegorical-life/allegoricallife-web/blob/master/LICENSE",
  );
});

test("code and correction links go to the website repository", async ({ page }) => {
  await page.goto("/developers");
  await expect(page.getByRole("link", { name: "View the code" })).toHaveAttribute(
    "href",
    "https://github.com/allegorical-life/allegoricallife-web",
  );
  await page.goto("/incidents/sakana-ai-scientist");
  await expect(page.getByRole("link", { name: "Report a correction" })).toHaveAttribute(
    "href",
    "https://github.com/allegorical-life/allegoricallife-web/issues/new",
  );
});

test("a v1.2 comparison link stays v1.2 until switched", async ({ page }) => {
  await page.goto("/rubric/compare?v=1.2&c=2223223222,2233311121,1101112111,0100131311");
  await expect(page.getByText("Scored under rubric v1.2.")).toBeVisible();
  await expect(page.getByText("Depth (experimental):")).toHaveCount(0);
  await expect.poll(() => new URL(page.url()).searchParams.get("v")).toBe("1.2");
  await page.getByRole("button", { name: "Switch to v1.3.1" }).click();
  await expect(page.getByText("Depth (experimental):")).toHaveCount(4);
});

test("the superseded v1.2 PDF still downloads but is kept out of search", async ({ request }) => {
  const old = "/paper/allegorical-life-and-allegorical-theology-conceptual-framework-v1.2.pdf";
  const res = await request.get(old);
  expect(res.status()).toBe(200);
  expect(res.headers()["x-robots-tag"]).toBe("noindex");
});
