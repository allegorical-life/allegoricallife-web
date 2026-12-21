import { ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { pageMetadata } from "@/lib/seo";
import { Markdown } from "@/components/paper/markdown";
import { Button } from "@/components/ui/button";
import { getQuickStart } from "@/lib/paper";

export const metadata: Metadata = pageMetadata({
  path: "/quick-start",
  title: "AI agent governance quick-start",
  description:
    "A plain-language overview for policymakers, security leaders and practitioners: two questions to ask about any AI agent, a practical test, five governance tiers and an optional depth axis.",
  type: "article",
});

export default function QuickStartPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 space-y-4">
        <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          Plain-language overview
        </p>
        <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
          Policy and practitioner quick-start
        </h1>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/rubric">
              Score a system with the rubric <ArrowRightIcon />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/paper">Read the full paper</Link>
          </Button>
        </div>
      </header>

      <article aria-label="Quick-start">
        <Markdown>{getQuickStart()}</Markdown>
      </article>
    </main>
  );
}
