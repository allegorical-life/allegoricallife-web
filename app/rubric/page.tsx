import type { Metadata } from "next";
import { Suspense } from "react";

import { HowScoringWorks } from "@/components/rubric/how-scoring-works";
import { RubricTool } from "@/components/rubric/rubric-tool";
import { RUBRIC } from "@/lib/rubric/rubric";

export const metadata: Metadata = {
  title: "Diagnostic Audit Rubric",
  description:
    "Score an AI agent system on ten dimensions from the Allegorical Life and Allegorical Theology framework and see its governance tier, floor rules and recommended first-line response.",
};

/** Static shell: the intro is real content (headings, text) so it is in the initial HTML. */
function RubricSkeleton({ intro }: { intro: React.ReactNode }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="space-y-10">
        {intro}
        <div aria-hidden className="space-y-4">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-xl border bg-card" />
          ))}
        </div>
      </div>
      <div aria-hidden className="hidden h-96 animate-pulse rounded-xl border bg-card lg:block" />
    </div>
  );
}

function RubricIntro() {
  return (
    <header className="max-w-3xl space-y-4 print:hidden">
      <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
        Appendix A · Rubric v{RUBRIC.version}
      </p>
      <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
        Diagnostic Audit Rubric
      </h1>
      <p className="text-lg text-muted-foreground">
        Score an agent system on ten dimensions and see where it lands: how it could{" "}
        <strong className="font-semibold text-life-text">spread</strong>, and how it stands toward
        the intent of the people who{" "}
        <strong className="font-semibold text-theology-text">built it</strong>.
      </p>
      <p
        role="note"
        className="rounded-lg border border-l-4 border-l-bridge-mid bg-card px-4 py-3 text-sm"
      >
        <strong>Unvalidated.</strong> {RUBRIC.disclaimer}
      </p>
      <HowScoringWorks />
    </header>
  );
}

export default function RubricPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <Suspense fallback={<RubricSkeleton intro={<RubricIntro />} />}>
        <RubricTool intro={<RubricIntro />} />
      </Suspense>
    </main>
  );
}
