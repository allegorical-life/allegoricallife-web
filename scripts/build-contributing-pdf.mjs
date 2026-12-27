#!/usr/bin/env node
/**
 * Renders CONTRIBUTING.md as the PDF that visitors download from /developers.
 * Run it after every change to CONTRIBUTING.md:
 *
 *   pnpm build:contributing
 *
 * Uses Playwright's Chromium (`pnpm exec playwright install chromium`) and
 * loads the site's typefaces from Google Fonts.
 */
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const output = join(root, "public", "contributing", "allegorical-life-contributing-guide.pdf");
const markdown = readFileSync(join(root, "CONTRIBUTING.md"), "utf8");
const body = renderToStaticMarkup(
  createElement(Markdown, { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSlug] }, markdown),
);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Contributing to Allegorical Life</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist+Mono&family=Inter:wght@400;600&family=Newsreader:opsz,wght@6..72,600&display=block">
<style>
  body { margin: 0; color: #18181b; font: 10pt/1.45 Inter, sans-serif; }
  h1, h2, h3 { font-family: Newsreader, serif; font-weight: 600; line-height: 1.2; break-after: avoid; }
  h1 { margin: 0 0 11pt; padding-bottom: 7pt; border-bottom: 2pt solid #5b21b6; font-size: 27pt; }
  h2 { margin: 15pt 0 5pt; font-size: 16pt; }
  h3 { margin: 13pt 0 4pt; font-size: 12.5pt; }
  p, ul, ol, table, pre { margin: 0 0 7pt; }
  p, li { orphans: 3; widows: 3; }
  ul, ol { padding-left: 17pt; }
  li { margin-bottom: 3pt; break-inside: avoid; }
  a { color: #5b21b6; text-underline-offset: 2pt; }
  table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
  th, td { padding: 3.5pt 7pt; border: 0.5pt solid #d4d4d8; text-align: left; vertical-align: top; }
  th { background: #f4f4f5; font-weight: 600; }
  table, pre { break-inside: avoid; }
  code { font-family: "Geist Mono", monospace; font-size: 0.9em; }
  pre { padding: 8pt 10pt; border: 0.5pt solid #d4d4d8; border-radius: 4pt; background: #f4f4f5; white-space: pre-wrap; }
</style>
</head>
<body><main>${body}</main></body>
</html>`;

const footer = `<div style="width:100%;margin:0 0.85in;display:flex;justify-content:space-between;font:8px sans-serif;color:#52525b">
<span>allegoricallife.org</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`;

mkdirSync(dirname(output), { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle" });
  const missing = await page.evaluate(async () => {
    await document.fonts.ready;
    return ["Inter", "Newsreader", "Geist Mono"].filter(
      (family) => ![...document.fonts].some((f) => f.family.replaceAll('"', "") === family && f.status === "loaded"),
    );
  });
  if (missing.length) throw new Error(`Fonts did not load: ${missing.join(", ")}. Check the connection and try again.`);
  await page.pdf({
    path: output,
    format: "Letter",
    margin: { top: "0.6in", bottom: "0.7in", left: "0.85in", right: "0.85in" },
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: footer,
    tagged: true,
    outline: true,
  });
} finally {
  await browser.close();
}
console.log(`Wrote ${output}`);
