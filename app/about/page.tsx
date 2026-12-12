import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About the author",
  description: `About ${SITE.author}, author of the Allegorical Life and Allegorical Theology framework.`,
};

const BIO = [
  "Long Island native Shenole Latimer started at Stony Brook University with the goal of one day becoming a cetologist (whale biologist). He planned to major in marine biology and to narrow his focus to whales once he transferred to Oregon State University for graduate studies.",
  "However, a fateful event occurred that would see Latimer join the Stony Brook University Jazz Ensemble, declare a major in music, and go on to have a successful 22-year career as a professional, touring musician.",
  "In 2016, two years after moving to Florida, he began teaching himself to code because physical difficulties were making it increasingly hard to perform on stage. By 2020, he realized he would have to retire from music entirely and began seeking a job in tech. Latimer was hired by a blockchain infrastructure company as a junior software engineer, but rose to be the company's Chief Information Officer (CIO) in just 2 years.",
  "Shortly after achieving his C-suite position, Shenole was diagnosed with Primary Progressive Multiple Sclerosis. He ended up resigning from the company because he needed a work environment with climate settings adjusted to an optimum level to accommodate his MS.",
  "From mid-2022, Latimer became the work-at-home fractional CTO for several tech startups, including one named Rhodes Academy, where he now serves as the full-time CIO.",
];

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 flex flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:text-left">
        <Image
          src="/img/shenole-latimer-2027promo01.jpg"
          alt="Portrait of Shenole Latimer, smiling, in a black durag, dark blazer and cream scarf"
          width={500}
          height={500}
          priority
          sizes="(min-width: 640px) 208px, 176px"
          className="size-44 shrink-0 rounded-full object-cover shadow-md ring-2 ring-border ring-offset-4 ring-offset-background sm:size-52"
        />
        <div className="space-y-3">
          <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
            About the author
          </p>
          <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            {SITE.author}
          </h1>
          <p className="text-lg text-muted-foreground">
            Independent contributor. This work has no institutional affiliation.
          </p>
        </div>
      </header>

      <div className="space-y-6 leading-7">
        <section aria-labelledby="bio" className="space-y-4">
          <h2 id="bio" className="font-serif text-2xl font-semibold">
            Biography
          </h2>
          {BIO.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>

        <section aria-labelledby="the-work" className="space-y-4">
          <h2 id="the-work" className="font-serif text-2xl font-semibold">
            The work
          </h2>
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
              &ldquo;I am not a trained, professional scientist.&rdquo; &hellip; &ldquo;Please DO NOT
              view this document as anything more than my personal attempt to contribute a framework
              from which qualified professionals may leverage.&rdquo;
            </p>
            <footer className="mt-2 text-sm text-muted-foreground">
              From the paper&apos;s Author&apos;s Statement
            </footer>
          </blockquote>
        </section>

        <section
          aria-labelledby="contact"
          className="rounded-xl border border-dashed bg-card p-5"
        >
          <h2 id="contact" className="font-serif text-xl font-semibold">
            Contact
          </h2>
          <p className="mt-2 text-muted-foreground">
            A way to get in touch will be added here. For now, the paper, the rubric and the{" "}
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
