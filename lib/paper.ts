import { readFileSync } from "node:fs";
import { join } from "node:path";

import GithubSlugger from "github-slugger";

/**
 * The paper's Markdown lives in content/v1.3.1/paper.md (synced from the
 * provenance repo by scripts/sync-paper.mjs). It is read at build time.
 */
const PAPER_PATH = join(process.cwd(), "content", "v1.3.1", "paper.md");
const QUICK_START_HEADING = "## Policy and Practitioner Quick-Start";

export const PAPER_PDF_URL =
  "/paper/allegorical-life-and-allegorical-theology-conceptual-framework-v1.3.1.pdf";

function readPaper(): string {
  return readFileSync(PAPER_PATH, "utf8").replace(/\r\n/g, "\n");
}

/** The paper without its title block and the "Note on this file" callout. */
export function getPaperBody(): string {
  const parts = readPaper().split("\n---\n");
  // parts[0] is the title block + note; the abstract starts in parts[1].
  return parts.slice(1).join("\n---\n").trim();
}

/** The abstract as plain text, without its label. */
export function getAbstract(): string {
  const m = /^\*\*Abstract\.\*\*\s+(.+)$/m.exec(getPaperBody());
  if (!m) throw new Error("Abstract not found in paper.md");
  return plain(m[1]);
}

export function getKeywords(): string[] {
  const m = /^\*\*Keywords:\*\*\s+(.+)$/m.exec(getPaperBody());
  if (!m) throw new Error("Keywords not found in paper.md");
  return m[1].split(";").map((k) => k.trim());
}

/** The plain-language Quick-Start section, without its own heading. */
export function getQuickStart(): string {
  const body = getPaperBody();
  const start = body.indexOf(QUICK_START_HEADING);
  if (start === -1) throw new Error("Quick-Start section not found in paper.md");
  const afterHeading = body.slice(start + QUICK_START_HEADING.length);
  const end = afterHeading.indexOf("\n---\n");
  return (end === -1 ? afterHeading : afterHeading.slice(0, end)).trim();
}

export interface TocItem {
  id: string;
  title: string;
  level: 2 | 3;
}

function plain(text: string): string {
  return text.replace(/[*_`]/g, "").trim();
}

/** Headings (## and ###) with the same ids rehype-slug will generate. */
export function getToc(markdown: string): TocItem[] {
  const slugger = new GithubSlugger();
  const items: TocItem[] = [];
  let inFence = false;
  for (const line of markdown.split("\n")) {
    if (line.startsWith("```")) inFence = !inFence;
    if (inFence) continue;
    const m = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!m) continue;
    const title = plain(m[2]);
    items.push({ id: slugger.slug(title), title, level: m[1].length as 2 | 3 });
  }
  return items;
}
