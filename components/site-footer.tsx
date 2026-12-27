import Link from "next/link";

import { CopyrightYears } from "@/components/copyright-years";
import { SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t print:hidden">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-muted-foreground sm:px-6 md:grid-cols-[2fr_1fr]">
        <div className="max-w-prose space-y-2">
          <p className="font-serif text-base font-semibold text-foreground">
            {SITE.name} &amp; Allegorical Theology
          </p>
          <p>
            A conceptual framework by {SITE.author}, manuscript v{SITE.paperVersion}. A preprint,
            not peer reviewed. The framework makes no claim that AI agents are alive, conscious or
            owed moral status; responsibility stays with the people and organizations who build and
            deploy them.
          </p>
          <p>
            DOI:{" "}
            <a
              className="break-all underline underline-offset-4"
              href={SITE.paperDoiUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {SITE.paperDoi}<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
        <ul className="space-y-1.5 md:text-right">
          <li>
            <Link className="underline-offset-4 hover:underline" href="/paper">
              Read the paper
            </Link>
          </li>
          <li>
            <Link className="underline-offset-4 hover:underline" href="/provenance">
              How it was developed
            </Link>
          </li>
          <li>
            <Link className="underline-offset-4 hover:underline" href="/developers">
              Open-source tools
            </Link>
          </li>
          <li>
            <Link className="underline-offset-4 hover:underline" href="/developers#contribute">
              How to contribute
            </Link>
          </li>
          <li>
            <a
              className="underline-offset-4 hover:underline"
              href={SITE.repo}
              target="_blank"
              rel="noopener noreferrer"
            >
              Source and transcript on GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <Link className="underline-offset-4 hover:underline" href="/design-system">
              Design system
            </Link>
          </li>
        </ul>
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-7xl px-4 py-5 text-center text-sm text-muted-foreground sm:px-6">
          &copy; <CopyrightYears startYear={SITE.copyrightStartYear} /> AllegoricalLife.org.
          Paper and rubric text:{" "}
          <a
            className="underline underline-offset-4"
            href={SITE.textLicenseUrl}
            target="_blank"
            rel="license noopener noreferrer"
          >
            CC BY 4.0<span className="sr-only"> (opens in a new tab)</span>
          </a>
          . Code:{" "}
          <a
            className="underline underline-offset-4"
            href={SITE.codeLicenseUrl}
            target="_blank"
            rel="license noopener noreferrer"
          >
            MIT<span className="sr-only"> (opens in a new tab)</span>
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
