import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { pageMetadata } from "@/lib/seo";
import { IncidentArchive } from "@/components/incidents/incident-archive";
import { JsonLd } from "@/components/json-ld";
import { CompareTool } from "@/components/rubric/compare-tool";
import { LAST_REVIEWED, getIncidents } from "@/lib/incidents/incidents";
import { FEED_ALTERNATES, archiveJsonLd } from "@/lib/incidents/seo";

const base = pageMetadata({
  path: "/rubric/compare",
  title: "Agentic AI incidents and case calibrator",
  description:
    "An archive of reported agentic AI incidents since 2024, and four worked cases scored side by side to show what moves a system between governance tiers.",
});

export const metadata: Metadata = {
  ...base,
  alternates: { ...base.alternates, types: FEED_ALTERNATES },
};

export default function ComparePage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd data={archiveJsonLd()} />
      <header className="mb-8 max-w-3xl space-y-4">
        <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          Table A4 · Worked cases
        </p>
        <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
          Incident calibrator
        </h1>
        <p className="text-lg text-muted-foreground">
          Two documented 2026 events and two illustrative cases, scored on the same ten dimensions.
          Toggle any score to see which single behavior tips a system into a different tier. To
          score your own system instead, use the{" "}
          <Link href="/rubric" className="text-theology-text underline underline-offset-4">
            rubric
          </Link>
          . For reported events since 2024, see the{" "}
          <a href="#archive" className="text-theology-text underline underline-offset-4">
            incident archive
          </a>
          .
        </p>
      </header>
      <Suspense
        fallback={<div aria-hidden className="h-96 animate-pulse rounded-xl border bg-card" />}
      >
        <CompareTool />
      </Suspense>
      <IncidentArchive incidents={getIncidents()} lastReviewed={LAST_REVIEWED} />
    </main>
  );
}
