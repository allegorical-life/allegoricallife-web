import { readFile } from "node:fs/promises";

import { expect, test, type Page } from "@playwright/test";

import { PRESETS } from "../../lib/rubric/presets";
import { DIMENSION_IDS } from "../../lib/rubric/types";
import { DIMENSIONS } from "../../lib/rubric/rubric";

const LEVEL_LABELS = ["Inert", "Controlled", "Elevated", "Critical"];

/** Click the option for each of the ten dimensions. */
async function scoreAll(page: Page, scores: Record<string, number | null>) {
  for (const d of DIMENSIONS) {
    const value = scores[d.id];
    if (value === null || value === undefined) continue;
    const group = page.getByRole("radiogroup", { name: d.name, exact: true });
    await group.getByRole("radio", { name: new RegExp(`^${LEVEL_LABELS[value]}`) }).click();
  }
}

/** Hold a key for a realistic moment: Radix moves focus on a timeout and only selects while the key is still down. */
async function holdKey(page: Page, key: string) {
  await page.keyboard.down(key);
  await page.waitForTimeout(60);
  await page.keyboard.up(key);
}

const meter = (page: Page, axis: "Horizontal" | "Vertical") =>
  page.getByRole("meter", { name: new RegExp(`^${axis}`) });

test.describe("rubric", () => {
  test("the heading and intro are in the initial HTML (SEO / no-JS shell)", async ({ request }) => {
    const html = await (await request.get("/rubric")).text();
    expect(html).toContain("Diagnostic Audit Rubric");
    expect(html).toContain("Unvalidated.");
  });

  test("starts empty and shows progress", async ({ page }) => {
    await page.goto("/rubric");
    await expect(page.getByText("0 of 10 scored").first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Markdown" })).toBeDisabled();
  });

  test("scoring by clicking gives the Hugging Face result (Tier 4, 11/11)", async ({ page }) => {
    await page.goto("/rubric");
    const hf = PRESETS.find((p) => p.id === "hf-incident")!;
    await scoreAll(page, hf.scores);

    await expect(page.getByRole("heading", { name: "Uncontained autonomous actor" })).toBeVisible();
    await expect(meter(page, "Horizontal")).toHaveAttribute("aria-valuenow", "11");
    await expect(meter(page, "Vertical")).toHaveAttribute("aria-valuenow", "11");
    await expect(page.getByText("0 of 10 scored")).toHaveCount(0);
  });

  test("keyboard: arrow keys move the selection within a dimension", async ({ page }) => {
    await page.goto("/rubric");
    const group = page.getByRole("radiogroup", { name: "Corrigibility", exact: true });
    await group.getByRole("radio", { name: /^Inert/ }).click();
    await holdKey(page, "ArrowRight");
    await expect(group.getByRole("radio", { name: /^Controlled/ })).toBeChecked();
    await holdKey(page, "ArrowRight");
    await expect(group.getByRole("radio", { name: /^Elevated/ })).toBeChecked();
  });

  test("the address bar becomes a shareable link that reproduces the state", async ({ page, browser }) => {
    await page.goto("/rubric");
    const sr = PRESETS.find((p) => p.id === "self-replication")!;
    await scoreAll(page, sr.scores);
    await expect(page.getByRole("heading", { name: "Proliferation (biofilm) hazard" })).toBeVisible();

    await expect.poll(() => new URL(page.url()).searchParams.get("s")).toBe(
      DIMENSION_IDS.map((id) => sr.scores[id]).join(""),
    );
    const shared = page.url();

    const other = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await other.goto(shared);
    await expect(other.getByRole("heading", { name: "Proliferation (biofilm) hazard" })).toBeVisible();
    await expect(meter(other, "Horizontal")).toHaveAttribute("aria-valuenow", "13");
    await expect(meter(other, "Vertical")).toHaveAttribute("aria-valuenow", "6");
    await other.close();
  });

  test("a malformed link falls back to an empty rubric without crashing", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/rubric?v=1.2&s=%3Cscript%3Ealert(1)%3C%2Fscript%3E&n=%00%00x");
    await expect(page.getByText("0 of 10 scored").first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("a link from another rubric version shows a notice", async ({ page }) => {
    await page.goto("/rubric?v=9.9&s=0000000000");
    await expect(page.getByRole("status")).toContainText("rubric version 9.9");
  });

  test("the alignment-faking example is Tier 3B because of a floor rule", async ({ page }) => {
    await page.goto("/rubric");
    await page.getByRole("button", { name: "Alignment-faking evaluation" }).click();
    await expect(page.getByRole("heading", { name: "Sovereignty (scheming) hazard" })).toBeVisible();
    await expect(page.getByText(/Totals alone give/)).toContainText("Tier 2");
    await expect(page.getByText(/raised this to/)).toContainText("Tier 3B");
    await expect(page.getByText("V1 Corrigibility = 3.")).toBeVisible();
  });

  test("downloads Markdown and JSON snapshots with the disclaimer", async ({ page }) => {
    await page.goto("/rubric");
    await page.getByRole("button", { name: "Hugging Face incident" }).click();

    const [md] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Markdown" }).click(),
    ]);
    expect(md.suggestedFilename()).toBe("audit-snapshot-hugging-face-incident.md");
    const mdText = await readFile((await md.path())!, "utf8");
    expect(mdText).toContain("Illustrative, unvalidated rubric");
    expect(mdText).toContain("Tier 4, Uncontained autonomous actor");

    const [json] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "JSON" }).click(),
    ]);
    const parsed = JSON.parse(await readFile((await json.path())!, "utf8"));
    expect(parsed.schema).toBe("allegoricallife.audit-snapshot/1");
    expect(parsed.tier).toBe("4");
    expect(parsed.totals).toEqual({ horizontal: 11, vertical: 11 });
    expect(parsed.label).toBe("Hugging Face incident");
  });

  test("print layout shows the snapshot and hides the interactive UI", async ({ page }) => {
    await page.goto("/rubric");
    await page.getByRole("button", { name: "Coding assistant" }).click();
    await page.emulateMedia({ media: "print" });
    await expect(page.getByRole("heading", { name: "Coding assistant", level: 1 })).toBeVisible();
    await expect(page.getByText("Illustrative, unvalidated rubric").last()).toBeVisible();
    await expect(page.getByRole("radiogroup").first()).toBeHidden();
    await expect(page.getByRole("banner")).toBeHidden();
  });

  test("copy link puts the shareable URL on the clipboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/rubric");
    await page.getByRole("button", { name: "Coding assistant" }).click();
    await page.getByRole("button", { name: "Copy link" }).click();
    await expect(page.getByText("Link copied")).toBeVisible();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(new URL(clip).searchParams.get("s")).toBe("1101112111");
  });

  test("reset clears everything", async ({ page }) => {
    await page.goto("/rubric");
    await page.getByRole("button", { name: "Coding assistant" }).click();
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(page.getByText("0 of 10 scored").first()).toBeVisible();
    await expect.poll(() => new URL(page.url()).search).toBe("");
  });
});

test.describe("rubric versions and depth", () => {
  test("a v1.2 link stays v1.2 while edited, and upgrades only on request", async ({ page }) => {
    await page.goto("/rubric?v=1.2&s=0000000000");
    await expect(page.getByText("Scored under rubric v1.2.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Domesticated utility" })).toBeVisible();
    await expect(page.getByLabel("Scoring mode (optional)")).toHaveCount(0);
    await expect(page.getByText("Depth axis: experimental and optional")).toHaveCount(0);
    await expect(page.getByText("Appendix A · Rubric v1.2")).toBeVisible();
    await expect(page.getByText("Optional: the depth axis")).toHaveCount(0);

    await scoreAll(page, { H1: 1 });
    await expect.poll(() => new URL(page.url()).searchParams.get("s")).toBe("1000000000");
    expect(new URL(page.url()).searchParams.get("v")).toBe("1.2");

    await page.getByRole("button", { name: "Switch to v1.3.1" }).click();
    await expect(page.getByRole("heading", { name: "Contained utility" })).toBeVisible();
    await expect.poll(() => new URL(page.url()).searchParams.get("v")).toBe("1.3.1");
    await expect(page.getByText("Appendix A · Rubric v1.3.1")).toBeVisible();
  });

  test("the depth axis adds a label without changing the tier", async ({ page }) => {
    await page.goto("/rubric?v=1.3.1&s=0000000000");
    await page.getByText("Depth axis: experimental and optional").click();
    for (const name of ["Enclosure dependence", "Context dependence"]) {
      await page.getByRole("radiogroup", { name }).getByRole("radio", { name: /^Critical/ }).click();
    }
    await page.getByLabel("Feral-condition status").selectOption("untested");
    await expect(page.getByText("Feral (feral score 6/6; untested)").first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Contained utility" })).toBeVisible();
    await expect.poll(() => new URL(page.url()).searchParams.get("d")).toBe("33");
  });
});

test.describe("rubric on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("a bottom bar shows the result and opens the full summary", async ({ page }) => {
    await page.goto("/rubric?v=1.2&s=0100030000");
    const bar = page.locator("div.fixed.bottom-0");
    await expect(bar).toContainText("Tier 3B");
    await expect(bar).toContainText("Horizontal 1");
    await bar.getByRole("button", { name: "Details" }).click();
    const sheet = page.getByRole("dialog");
    await expect(sheet.getByRole("heading", { name: "Sovereignty (scheming) hazard" })).toBeVisible();
    await expect(sheet.getByText("V1 Corrigibility = 3.")).toBeVisible();
  });
});

test("theme toggle switches to dark and back", async ({ page }) => {
  await page.goto("/rubric");
  await page.getByRole("button", { name: "Change color theme" }).click();
  await page.getByRole("menuitemradio", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("button", { name: "Change color theme" }).click();
  await page.getByRole("menuitemradio", { name: "Light" }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});
