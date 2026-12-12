import type { Metadata } from "next";
import Link from "next/link";

import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About the author",
  description: `About ${SITE.author}, author of the Allegorical Life and Allegorical Theology framework.`,
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 space-y-4">
        <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          About the author
        </p>
        <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
          {SITE.author}
        </h1>
        <p className="text-lg text-muted-foreground">
          Independent contributor; no institutional affiliation.
        </p>
      </header>

      <div className="space-y-6 leading-7">
        <p>
          {SITE.author} is the author of{" "}
          <Link href="/paper" className="text-theology-text underline underline-offset-4">
            <em>{SITE.paperTitle}</em>
          </Link>
          , a conceptual framework developed through a brainstorming session and an AI-assisted
          ideation process.
        </p>
        <blockquote className="rounded-r-lg border-l-4 border-l-bridge-mid bg-card px-5 py-3">
          <p>
            &ldquo;I am not a trained, professional scientist.&rdquo; &hellip; &ldquo;Please DO NOT view
            this document as anything more than my personal attempt to contribute a framework from
            which qualified professionals may leverage.&rdquo;
          </p>
          <footer className="mt-2 text-sm text-muted-foreground">
            From the paper&apos;s Author&apos;s Statement
          </footer>
        </blockquote>

        <section
          aria-labelledby="coming-soon"
          className="rounded-xl border border-dashed bg-card p-5"
        >
          <h2 id="coming-soon" className="font-serif text-xl font-semibold">
            More to come
          </h2>
          <p className="mt-2 text-muted-foreground">
            A fuller biography and a way to get in touch will be added here. For now, the paper, the
            rubric and the{" "}
            <Link href="/provenance" className="text-theology-text underline underline-offset-4">
              provenance page
            </Link>{" "}
            describe the work and how it was made.
          </p>
        </section>
      </div>
    </main>
  );
}
