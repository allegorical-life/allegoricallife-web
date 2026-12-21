/**
 * Search and answer-engine metadata: per-page tags and schema.org JSON-LD.
 * Every fact here must also be true of what the pages themselves say.
 */
import type { Metadata } from "next";

import source from "@/content/v1.3.1/SOURCE.json";
import { PAPER_PDF_URL, getAbstract, getKeywords } from "@/lib/paper";
import { SITE } from "@/lib/site";

export const PORTRAIT_PATH = "/img/shenole-latimer-2027promo01.jpg";

/** Month precision, matching the manuscript's "December 2026". */
export const PAPER_PUBLISHED = "2026-12";
/** The day the current version was synced into the site. */
export const PAPER_MODIFIED = source.syncedAt.slice(0, 10);

const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Allegorical Life & Allegorical Theology: a two-pillar framework for AI agents",
};

export function absoluteUrl(path: string): string {
  return path === "/" ? SITE.url : `${SITE.url}${path}`;
}

/**
 * Canonical URL and social tags for one page. Next merges metadata shallowly, so
 * `openGraph` has to be complete here or the page loses the site name and image.
 */
export function pageMetadata({
  path,
  title,
  description,
  type = "website",
}: {
  path: string;
  title: string;
  description: string;
  type?: "website" | "article" | "profile";
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SITE.name,
      locale: "en_US",
      url: path,
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE] },
  };
}

const PERSON_ID = `${SITE.url}/about#author`;
export const WEBSITE_ID = `${SITE.url}/#website`;
const PAPER_ID = `${SITE.url}/paper#article`;

export const PERSON_REF = { "@id": PERSON_ID };

export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE.url,
        name: SITE.name,
        alternateName: "Allegorical Life and Allegorical Theology",
        description: SITE.description,
        inLanguage: "en",
        author: PERSON_REF,
        publisher: PERSON_REF,
      },
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: SITE.author,
        url: absoluteUrl("/about"),
        image: absoluteUrl(PORTRAIT_PATH),
        jobTitle: "Fractional CTO and systems architect",
        sameAs: ["https://github.com/shenole"],
      },
    ],
  };
}

export function paperJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    "@id": PAPER_ID,
    url: absoluteUrl("/paper"),
    headline: "Allegorical Life and Allegorical Theology",
    name: SITE.paperTitle,
    abstract: getAbstract(),
    keywords: getKeywords(),
    author: PERSON_REF,
    datePublished: PAPER_PUBLISHED,
    dateModified: PAPER_MODIFIED,
    version: SITE.paperVersion,
    creativeWorkStatus: "Preprint, not peer reviewed",
    inLanguage: "en",
    isAccessibleForFree: true,
    isPartOf: { "@id": WEBSITE_ID },
    image: absoluteUrl(OG_IMAGE.url),
    encoding: {
      "@type": "MediaObject",
      encodingFormat: "application/pdf",
      contentUrl: absoluteUrl(PAPER_PDF_URL),
    },
    identifier: { "@type": "PropertyValue", propertyID: "DOI", value: SITE.paperDoi },
    sameAs: [SITE.paperDoiUrl, SITE.repo],
  };
}

export function profileJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absoluteUrl("/about"),
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: PERSON_REF,
  };
}

export function rubricJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Diagnostic Audit Rubric for AI agents",
    url: absoluteUrl("/rubric"),
    description: SITE.rubricDisclaimer,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    author: PERSON_REF,
    isBasedOn: { "@id": PAPER_ID },
  };
}
