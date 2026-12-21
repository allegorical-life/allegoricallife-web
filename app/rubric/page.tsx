import type { Metadata } from "next";
import { Suspense } from "react";

import { JsonLd } from "@/components/json-ld";
import { pageMetadata, rubricJsonLd } from "@/lib/seo";
import { RubricIntro } from "@/components/rubric/rubric-intro";
import { RubricTool } from "@/components/rubric/rubric-tool";

export const metadata: Metadata = pageMetadata({
  path: "/rubric",
  title: "AI agent risk audit rubric",
  description:
    "Score an AI agent system on ten dimensions and see its governance tier, floor rules and recommended first-line response, with an optional experimental depth axis. Free and interactive.",
});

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

export default function RubricPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd data={rubricJsonLd()} />
      <Suspense fallback={<RubricSkeleton intro={<RubricIntro />} />}>
        <RubricTool />
      </Suspense>
    </main>
  );
}
