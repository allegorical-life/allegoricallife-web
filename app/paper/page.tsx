import { DownloadIcon, ExternalLinkIcon } from "lucide-react";
import type { Metadata } from "next";

import { JsonLd } from "@/components/json-ld";
import { PAPER_PUBLISHED, absoluteUrl, pageMetadata, paperJsonLd } from "@/lib/seo";
import { Markdown } from "@/components/paper/markdown";
import { TocNav } from "@/components/paper/toc-nav";
import { Button } from "@/components/ui/button";
import { PAPER_PDF_URL, getKeywords, getPaperBody, getToc } from "@/lib/paper";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({
    path: "/paper",
    title: "Allegorical Life and Allegorical Theology (full paper)",
    description: `${SITE.paperTitle} (manuscript v${SITE.paperVersion}). Read it online or download the PDF.`,
    type: "article",
  }),
  keywords: getKeywords(),
  // Highwire Press tags, which Google Scholar and other academic indexes read.
  other: {
    citation_title: SITE.paperTitle,
    citation_author: SITE.author,
    citation_publication_date: PAPER_PUBLISHED.replace("-", "/"),
    citation_doi: SITE.paperDoi,
    citation_pdf_url: absoluteUrl(PAPER_PDF_URL),
    citation_language: "en",
  },
};

export default function PaperPage() {
  const body = getPaperBody();
  const toc = getToc(body);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd data={paperJsonLd()} />
      <header className="mb-10 max-w-4xl space-y-5">
        <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          Theoretical perspective · Conceptual framework · Manuscript v{SITE.paperVersion}
        </p>
        <h1 className="font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-5xl">
          Allegorical Life and Allegorical Theology
        </h1>
        <p className="font-serif text-xl text-muted-foreground sm:text-2xl">
          A Two-Pillar Conceptual Framework for Analyzing Autonomous Artificial Intelligence Agents
        </p>
        <p className="text-muted-foreground">
          <span className="font-medium text-foreground">{SITE.author}</span> · Independent
          contributor; no institutional affiliation · December 2026
        </p>
        <p className="text-sm text-muted-foreground">
          DOI:{" "}
          <a
            className="break-all underline underline-offset-4"
            href={SITE.paperDoiUrl}
            rel="noopener noreferrer"
          >
            {SITE.paperDoi}
          </a>
        </p>
        <p
          role="note"
          className="rounded-lg border border-l-4 border-l-bridge-mid bg-card px-4 py-3 text-sm"
        >
          <strong>Preprint, not peer reviewed.</strong> This page is a rendering of the paper. The
          PDF is the canonical version; if the two differ, the PDF governs.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <a href={PAPER_PDF_URL} download>
              <DownloadIcon /> Download the PDF
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={SITE.repo} rel="noopener noreferrer">
              <ExternalLinkIcon /> Source and transcript on GitHub
            </a>
          </Button>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto">
          <details className="rounded-xl border bg-card p-4 lg:border-0 lg:bg-transparent lg:p-0" open>
            <summary className="cursor-pointer font-serif text-lg font-semibold lg:mb-2 lg:cursor-default lg:list-none">
              Contents
            </summary>
            <div className="mt-3 lg:mt-0">
              <TocNav items={toc} />
            </div>
          </details>
        </aside>

        <article aria-label="The paper" className="min-w-0">
          <Markdown>{body}</Markdown>
        </article>
      </div>
    </main>
  );
}
