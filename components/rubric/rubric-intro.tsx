import { CURRENT_VERSION, RUBRIC } from "@/lib/rubric/rubric";
import type { RubricVersion } from "@/lib/rubric/types";

import { HowScoringWorks } from "./how-scoring-works";

/** The page heading and explainer, worded for the version being scored. */
export function RubricIntro({ version = CURRENT_VERSION }: { version?: RubricVersion }) {
  return (
    <header className="max-w-3xl space-y-4 print:hidden">
      <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
        Appendix A · Rubric v{version}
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
      <HowScoringWorks version={version} />
    </header>
  );
}
