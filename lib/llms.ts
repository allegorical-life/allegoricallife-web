/** Plain-text versions of the site for language models (https://llmstxt.org). */
import { getIncidents, incidentPath } from "@/lib/incidents/incidents";
import { PAPER_PDF_URL, getAbstract, getKeywords, getPaperBody } from "@/lib/paper";
import { absoluteUrl } from "@/lib/seo";
import { NAV, SITE } from "@/lib/site";

const SUMMARIES: Record<(typeof NAV)[number]["href"], string> = {
  "/": "Overview of the two questions, the two pillars and the five governance tiers.",
  "/rubric": "Interactive ten-dimension diagnostic audit of an AI agent system, with an optional experimental depth axis.",
  "/rubric/compare": "The paper's four worked cases, and an archive of reported agentic AI incidents since 2024.",
  "/paper": "The full paper, with a PDF download.",
  "/quick-start": "Plain-language overview for policymakers and practitioners.",
  "/developers": "Open-source tools for scoring on the rubric: a scoring package, a command-line tool and a planned GitHub Action (coming soon).",
  "/provenance": "How the framework was developed, including the AI assistance used.",
  "/about": `Biography of the author, ${SITE.author}.`,
};

function header(): string {
  return [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    `Author: ${SITE.author}, an independent contributor with no institutional affiliation.`,
    `Status: manuscript v${SITE.paperVersion}, a preprint that has not been peer reviewed. ${SITE.rubricDisclaimer}`,
    `DOI: ${SITE.paperDoi} (${SITE.paperDoiUrl})`,
    "The framework does not claim that AI agents are alive, conscious or owed moral status.",
  ].join("\n");
}

export function llmsIndex(): string {
  return [
    header(),
    "",
    "## Pages",
    "",
    ...NAV.map((n) => `- [${n.label}](${absoluteUrl(n.href)}): ${SUMMARIES[n.href]}`),
    "",
    "## Incident archive",
    "",
    ...getIncidents().map((i) => `- [${i.title}](${absoluteUrl(incidentPath(i.id))}): ${i.date}`),
    "",
    "## Full text",
    "",
    `- [Paper in Markdown](${absoluteUrl("/llms-full.txt")}): the whole manuscript as plain text.`,
    `- [Paper PDF](${absoluteUrl(PAPER_PDF_URL)}): the canonical version.`,
    `- [Source repository](${SITE.repo}): the paper and the archived ideation transcript.`,
    "",
    "## Abstract",
    "",
    getAbstract(),
    "",
    `Keywords: ${getKeywords().join(", ")}`,
    "",
  ].join("\n");
}

export function llmsFull(): string {
  return [
    header(),
    "",
    `Source: ${absoluteUrl("/paper")}. The PDF (${absoluteUrl(PAPER_PDF_URL)}) is canonical.`,
    "",
    `# ${SITE.paperTitle}`,
    "",
    getPaperBody(),
    "",
  ].join("\n");
}
