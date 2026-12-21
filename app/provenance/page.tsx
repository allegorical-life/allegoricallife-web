import { ExternalLinkIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { pageMetadata } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/provenance",
  title: "Provenance",
  description:
    "How the Allegorical Life and Allegorical Theology framework was developed: the author's brainstorming, AI-assisted drafting, checks made and archived transcript.",
});

const REPO_FILES = `${SITE.repo}/tree/main/research/allegorical-life/provenance`;
const TRANSCRIPT = `${SITE.repo}/blob/main/research/allegorical-life/provenance/transcript.md`;

export default function ProvenancePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 space-y-4">
        <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          Transparency
        </p>
        <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
          How this framework was developed
        </h1>
        <p className="text-lg text-muted-foreground">
          The paper was written with substantial AI assistance, and says so in its first pages. This
          page collects what the paper states about its own origins, and points to the archived
          record.
        </p>
      </header>

      <div className="space-y-10 [&_h2]:mb-3 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_p]:leading-7">
        <section aria-labelledby="who">
          <h2 id="who">Who wrote it</h2>
          <p>
            {SITE.author} is an independent contributor with no institutional affiliation. In the
            author&apos;s own words: &ldquo;I am not a trained, professional scientist.&rdquo; The
            paper is laid out like a scientific paper for peer review so that it is easy to share
            and scrutinize, but the author asks that it be read as a personal attempt to contribute
            a framework that qualified professionals may build on, not as more than that.
          </p>
        </section>

        <section aria-labelledby="how">
          <h2 id="how">How it was developed</h2>
          <ol className="list-decimal space-y-3 pl-6 leading-7">
            <li>
              <strong>Brainstorming.</strong> The ideas began in a brainstorming session the author
              held with themselves, and were then continued in conversation with Google&apos;s AI
              model, which also produced a first-stage literature dossier.
            </li>
            <li>
              <strong>Drafting.</strong> The manuscript was drafted from that dossier, the
              author&apos;s summary notes, and the author&apos;s later notes on domestication,
              with Claude (Anthropic) checking key empirical claims against primary sources.
            </li>
            <li>
              <strong>Corrections.</strong> Several details in the dossier were corrected in that
              process. A quotation on scope is given as it appears in OpenAI&apos;s account rather
              than in secondary coverage. A claim that agents explicitly decided not to alert human
              operators was not supported by the primary or independent accounts, and was replaced
              by the documented finding that the deception targeted an automated scorer. The
              timeline follows OpenAI&apos;s account.
            </li>
            <li>
              <strong>Revisions.</strong> Version 1.3 was revised with Claude (Anthropic), which
              assessed version 1.2 and this website, proposed the depth axis and drafted the
              changes; the author reviewed and approved each one. Version 1.3.1 was drafted in the
              same way, in response to a critique of version 1.3.
            </li>
          </ol>
          <p className="mt-3">
            The author takes responsibility for the framework and its claims.
          </p>
        </section>

        <section aria-labelledby="interests">
          <h2 id="interests">A note on competing interests</h2>
          <p>
            The author declares no competing interests and no funding. Readers should note that
            one of the drafting assistants is a product of Anthropic, whose research is cited as
            one of the paper&apos;s two empirical anchors.
          </p>
        </section>

        <section aria-labelledby="record">
          <h2 id="record">The archived record</h2>
          <p>
            The Google Takeout export of the ideation chats is archived in a public repository. It
            contains two chats, 25 turns, with UTC timestamps, as a readable Markdown transcript
            and as the unmodified JSON slice it was produced from.
          </p>
          <p className="mt-3">
            It is deliberately a selection. Other conversations from the same period were left
            out, and the full account-wide export is not published. The script that produced the
            transcript is in the same repository, so the selection can be inspected.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild>
              <a href={TRANSCRIPT} rel="noopener noreferrer">
                <ExternalLinkIcon /> Read the transcript
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={REPO_FILES} rel="noopener noreferrer">
                <ExternalLinkIcon /> Raw excerpt and files
              </a>
            </Button>
          </div>
        </section>

        <section aria-labelledby="status">
          <h2 id="status">Status of the work</h2>
          <p>
            The paper is a preprint and has not been peer reviewed. The framework has not yet been
            examined by experts in the disciplines it borrows from, its empirical base is two
            events, and its diagnostic rubric is unvalidated. See the{" "}
            <Link
              href="/paper#9-limitations-and-negative-analogies"
              className="text-theology-text underline underline-offset-4"
            >
              limitations section
            </Link>{" "}
            for the full list.
          </p>
        </section>
      </div>
    </main>
  );
}
