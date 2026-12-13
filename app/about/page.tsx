import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { PORTRAIT_PATH, pageMetadata, profileJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: `About ${SITE.author}`,
  description:
    `About ${SITE.author}, author of the Allegorical Life and Allegorical Theology framework.`,
  type: "profile",
});

const BIO = [
  "Long Island native Shenole Latimer began his studies at Stony Brook University aiming to become a cetologist, planning to major in marine biology before pursuing graduate work on whales at Oregon State University. An unexpected turn into the Stony Brook University Jazz Ensemble changed his trajectory—he switched his major to music and went on to spend 22 years as a professional touring musician.",
  "After relocating to Florida, Latimer began teaching himself to code in 2016 as emerging physical symptoms made life on the road increasingly difficult. Retiring from live performance in 2020, he joined a blockchain infrastructure company as a junior software engineer and rose to Chief Information Officer within two years. Shortly after stepping into the C-suite, he was diagnosed with Primary Progressive Multiple Sclerosis and stepped down to work from a climate-controlled remote environment suited to managing his condition.",
  "Since mid-2022, Latimer has served as a remote fractional CTO and systems architect for technology startups. Drawing on his early grounding in biology, decades of live musical improvisation, and hands-on experience building distributed software, his independent research explores conceptual frameworks for governing autonomous AI agents.",
];

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd data={profileJsonLd()} />
      <header className="mb-8 flex flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:text-left">
        <Image
          src={PORTRAIT_PATH}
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
