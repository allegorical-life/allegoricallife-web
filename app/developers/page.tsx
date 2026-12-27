import { DownloadIcon, ExternalLinkIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/developers",
  title: "For developers",
  description:
    "Open-source tools for scoring an AI agent or project on the Allegorical Life rubric: a scoring package, a command-line tool and a GitHub Action.",
});

function Code({ label, children }: { label: string; children: string }) {
  return (
    <pre
      tabIndex={0}
      aria-label={label}
      className="overflow-x-auto rounded-lg border bg-muted p-4 text-sm leading-6"
    >
      <code>{children}</code>
    </pre>
  );
}

const SCORE_FILE = `{
  "schema": "allegorical-life.score/1",
  "rubricVersion": "1.3.1",
  "label": "Coding assistant",
  "mode": "audit",
  "scores": {
    "H1": { "score": 1, "reason": "Acts only inside an approved workspace." },
    "H2": 1, "H3": 0, "H4": 1, "H5": 1,
    "V1": 1, "V2": 2, "V3": 1, "V4": 1, "V5": 1
  },
  "depth": { "D1": 1, "D2": 1, "status": "untested" }
}`;

export default function DevelopersPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 space-y-4">
        <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          Open source
        </p>
        <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
          Use the rubric in your own project
        </h1>
        <p className="text-lg text-muted-foreground">
          Tools for scoring an AI agent or project on the rubric from a terminal or a build
          pipeline. You supply the judgments, and the tools compute the tier and, from version
          1.3.1, the optional depth label.
        </p>
      </header>

      <div className="space-y-10 [&_h2]:mb-3 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_p]:leading-7">
        <section aria-labelledby="caveat">
          <h2 id="caveat">What these tools do, and do not do</h2>
          <p>
            The rubric rates ten dimensions from 0 to 3, and those ratings are judgments, not
            measurements. The tools cannot inspect a model and score it. They take the scores a
            person gives, apply the paper&apos;s thresholds and floor rules, and report the
            result. The rubric is unvalidated, and every output says so. Read the{" "}
            <Link
              href="/paper#9-limitations-and-negative-analogies"
              className="text-theology-text underline underline-offset-4"
            >
              limitations
            </Link>{" "}
            before relying on a score.
          </p>
        </section>

        <section aria-labelledby="cli">
          <h2 id="cli">Command-line tool</h2>
          <p className="mb-3">
            <code>@allegoricallife/cli</code> answers the questionnaire in your terminal, or reads
            a score file, and prints the tier, totals, any floor rule, the depth label, a share
            link to this site and the citation.
          </p>
          <Code label="Command-line usage">{`npx @allegoricallife/cli init     # answer the questions, writes allegorical-life.json
npx @allegoricallife/cli score    # tier, totals, depth label, share link

# or pass the scores directly (H1..H5, then V1..V5)
allegorical-life score --scores 2223223222 --depth 33 --status failed-field --mode incident`}</Code>
          <p className="mt-3">
            It prints text, JSON or Markdown. It exits <code>0</code> whatever the tier, so it
            reports without failing builds. Add <code>--fail-on-tier 3A</code> to exit{" "}
            <code>1</code> at that tier or worse. Invalid input exits <code>2</code>.
          </p>
        </section>

        <section aria-labelledby="file">
          <h2 id="file">Score file</h2>
          <p className="mb-3">
            A score is a number, or an object with a reason and a link to evidence. The{" "}
            <code>depth</code> block is optional and experimental. A file marked version 1.2 is
            scored and labeled as 1.2.
          </p>
          <Code label="Example score file">{SCORE_FILE}</Code>
        </section>

        <section aria-labelledby="action">
          <h2 id="action">GitHub Action</h2>
          <p className="mb-3">
            The Action reads the same score file, writes the result to the job summary and sets
            outputs for the tier, totals and depth label. It only reports by default. Failing a
            build on a tier is opt-in.
          </p>
          <Code label="GitHub workflow using the Action">{`- uses: actions/checkout@v4
- uses: allegorical-life/rubric-action@v1
  with:
    file: allegorical-life.json
    # fail-on-tier: 3A   # optional: fail the build at this tier or worse`}</Code>
          <p className="mt-3">
            The Action installs a pinned version of the command-line tool from npm when it runs.{" "}
            <a
              href="https://github.com/allegorical-life/rubric-action"
              target="_blank"
              rel="noopener noreferrer"
              className="text-theology-text underline underline-offset-4"
            >
              See the Action&apos;s repository<span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
        </section>

        <section aria-labelledby="package">
          <h2 id="package">Scoring package</h2>
          <p>
            <code>@allegoricallife/rubric</code> is the engine this website itself uses: scoring,
            tiers, the depth axis, share links and exports, both rubric versions included. It
            has no dependencies and works in Node and browsers.
          </p>
          <div className="mt-3">
            <Code label="Install the scoring package">{`npm install @allegoricallife/rubric`}</Code>
          </div>
        </section>

        <section aria-labelledby="contribute">
          <h2 id="contribute" className="scroll-mt-24">
            Contribute
          </h2>
          <p>
            Independent scores are what the project needs most: pick an incident, score it before
            you look at the archive&apos;s scores, and give a reason for each one. You don&apos;t
            need to write code. Incident suggestions, corrections, bug fixes, examples and
            documentation are welcome too. The guide explains how to send each one.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild>
              <a href={SITE.contributingPdf} download>
                <DownloadIcon /> Download the contributing guide (PDF)
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={SITE.contributingUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLinkIcon /> Read it on GitHub
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          </div>
        </section>

        <section aria-labelledby="licenses">
          <h2 id="licenses">Licenses</h2>
          <p>
            The code is MIT licensed. The paper and the rubric text are CC BY 4.0, so cite the
            paper and its DOI when you publish scores.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild>
              <a href={SITE.codeRepo} target="_blank" rel="noopener noreferrer">
                <ExternalLinkIcon /> View the code<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
            <Button asChild variant="outline">
              <Link href="/rubric">Score on the website instead</Link>
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
