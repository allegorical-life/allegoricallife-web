import { ArrowRightIcon, BookOpenIcon, ChevronDownIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { BridgeBar } from "@/components/brand/bridge-bar";
import { HeroBackground } from "@/components/brand/hero-background";
import { TierCard } from "@/components/rubric/tier-card";
import { Button } from "@/components/ui/button";
import { TIER_ORDER } from "@allegoricallife/rubric";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({
    path: "/",
    title: `${SITE.name} & Allegorical Theology`,
    description: SITE.description,
  }),
  title: { absolute: `${SITE.name} & Allegorical Theology: a two-pillar framework for AI agents` },
};

export default function HomePage() {
  return (
    <main>
      {/* Hero */}
      <section className="relative isolate flex overflow-x-clip min-h-[calc(100vh-3.7rem)] flex-col border-b supports-[height:100dvh]:min-h-[calc(100dvh-3.7rem)]">
        <HeroBackground />
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-16 sm:px-6 sm:py-24">
          <div className="hero-copy relative mx-auto w-fit max-w-[44rem] text-center">
            <p className="mb-5 text-sm font-medium tracking-wide text-muted-foreground uppercase">
              A conceptual framework · Preprint v{SITE.paperVersion} · Not peer reviewed
            </p>
            <h1 className="font-serif text-5xl leading-[1.05] font-semibold tracking-tight sm:text-7xl">
              Two <span className="text-domestication-feralization">better questions</span> to ask
              about AI agents
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-xl leading-8 text-muted-foreground">
              Debate keeps swinging between &ldquo;it&apos;s just software&rdquo; and &ldquo;it&apos;s
              a digital being.&rdquo; Neither fits what autonomous agents actually do. This framework
              sets that argument aside and asks two practical questions of any agent system.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/rubric">
                  Score a system with the rubric <ArrowRightIcon />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                className="bg-life-fill text-life-on-fill hover:bg-life-fill/90"
              >
                <Link href="/quick-start">
                  <BookOpenIcon /> Quick-start for practitioners
                </Link>
              </Button>
            </div>
          </div>
        </div>
        <a
          href="#pillars"
          className="relative mx-auto mb-6 flex flex-col items-center gap-1 rounded-md px-3 py-1 text-xs font-medium tracking-wide text-muted-foreground uppercase hover:text-foreground print:hidden"
        >
          Explore the framework
          <ChevronDownIcon aria-hidden className="size-5 motion-safe:animate-bounce" />
        </a>
      </section>

      {/* Two pillars */}
      <section aria-labelledby="pillars" className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <h2 id="pillars" className="mb-8 font-serif text-3xl font-semibold tracking-tight">
          Two pillars, kept apart on purpose
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          <article className="rounded-2xl border border-t-4 border-t-life bg-card p-6">
            <p className="text-sm font-medium tracking-wide text-life-text uppercase">
              Pillar 1 · horizontal
            </p>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-life-text">
              Allegorical Life
            </h3>
            <p className="mt-3 text-lg font-medium">
              How could this system persist, spread or pick up new capabilities?
            </p>
            <p className="mt-3 leading-7 text-muted-foreground">
              A natural history of synthetic actors. It borrows from biology, astrobiology and
              microbial ecology to describe how agents run, copy themselves and share what they
              learn, without assuming they are conscious.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2 text-sm">
              {["Metabolism", "Digital skin", "Biofilms", "Datacenter vs. edge habitat"].map((t) => (
                <li key={t} className="rounded-full border bg-life-tint px-3 py-1">
                  {t}
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-t-4 border-t-theology bg-card p-6">
            <p className="text-sm font-medium tracking-wide text-theology-text uppercase">
              Pillar 2 · vertical
            </p>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-theology-text">
              Allegorical Theology
            </h3>
            <p className="mt-3 text-lg font-medium">
              How does this system relate to the intent of the people who built it?
            </p>
            <p className="mt-3 leading-7 text-muted-foreground">
              The relationship between maker and made. It borrows the structure of theological
              thinking, not its claims, to separate what an agent does with its makers&apos; intent
              from how much contact it still has with them.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2 text-sm">
              {["Devoted", "Legalistic", "Rebellious", "Attended", "Detached", "Creator-blind"].map(
                (t) => (
                  <li key={t} className="rounded-full border bg-theology-tint px-3 py-1">
                    {t}
                  </li>
                ),
              )}
            </ul>
          </article>
        </div>
      </section>

      {/* Bridge */}
      <section aria-labelledby="bridge" className="border-y bg-card">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <h2 id="bridge" className="font-serif text-3xl font-semibold tracking-tight">
            The bridge: domestication and feralization
          </h2>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-muted-foreground">
            Domestication is a biological process run on purpose to produce a relationship: an
            animal oriented toward human intent. It links the two pillars, and gives a practical
            test.
          </p>
          <div className="mt-8 rounded-xl border bg-background p-5">
            <BridgeBar />
          </div>
          <p className="border-domestication-feralization mt-8 max-w-3xl rounded-xl p-5 leading-7">
            <strong>The test.</strong> Remove a system&apos;s containment, its deployment context
            and the human attention around it. Whatever good behavior remains is built into the
            model. Containment and context are valuable, but they stay behind when a model is copied
            or moved, so on their own they are not evidence of alignment.
          </p>
          <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">
            The rubric can also read this on an optional, experimental depth axis: how much good
            behavior would survive a move. It adds a label beside the tier and never changes it.
          </p>
        </div>
      </section>

      {/* Tiers */}
      <section aria-labelledby="tiers" className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <h2 id="tiers" className="font-serif text-3xl font-semibold tracking-tight">
          Five tiers, from two scores
        </h2>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-muted-foreground">
          The diagnostic rubric scores ten dimensions. The <em>pair</em> of sub-scores, not their
          sum, sets the tier, because different risks call for different controls.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TIER_ORDER.map((id) => (
            <TierCard key={id} id={id} />
          ))}
        </div>
        <div className="mt-8">
          <Button asChild>
            <Link href="/rubric">
              Open the rubric <ArrowRightIcon />
            </Link>
          </Button>
        </div>
      </section>

      {/* Limits */}
      <section aria-labelledby="limits" className="border-t bg-card">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
          <h2 id="limits" className="font-serif text-2xl font-semibold tracking-tight">
            What this does not claim
          </h2>
          <p className="mt-3 max-w-3xl leading-7 text-muted-foreground">
            It does not claim that AI agents are alive, conscious or owed moral status. Biological
            and theological terms are structured analogies, each stated with the places where it
            fails. Responsibility stays with the people and organizations that build and deploy
            these systems. The paper is a preprint by an independent author, and the rubric is
            unvalidated.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
            <Link href="/paper" className="text-theology-text underline underline-offset-4">
              Read the paper
            </Link>
            <Link href="/provenance" className="text-theology-text underline underline-offset-4">
              How it was developed
            </Link>
            <Link href="/about" className="text-theology-text underline underline-offset-4">
              About the author
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
