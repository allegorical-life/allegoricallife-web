import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CompareTool } from "@/components/rubric/compare-tool";

export const metadata: Metadata = {
  title: "Incident calibrator",
  description:
    "Compare the paper's four worked cases side by side, and change individual rubric scores to see how specific behaviors move a system across governance tiers.",
};

export default function ComparePage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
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
          .
        </p>
      </header>
      <Suspense
        fallback={<div aria-hidden className="h-96 animate-pulse rounded-xl border bg-card" />}
      >
        <CompareTool />
      </Suspense>
    </main>
  );
}
