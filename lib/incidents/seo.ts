/** Metadata, structured data and feed for the incident pages. */
import type { Metadata } from "next";

import {
  FEED_PATH,
  SETTING_LABEL,
  getIncidents,
  incidentPath,
  type Incident,
} from "@/lib/incidents/incidents";
import { getTier } from "@allegoricallife/rubric";
import { PERSON_REF, WEBSITE_ID, absoluteUrl } from "@/lib/seo";
import { SITE } from "@/lib/site";

const ARCHIVE_ID = `${SITE.url}/rubric/compare#archive`;
const FEED_TITLE = `${SITE.name}: agentic AI incidents`;

export const FEED_ALTERNATES = {
  "application/rss+xml": [{ url: FEED_PATH, title: FEED_TITLE }],
};

/** The summary, cut at a word boundary to the length search results show. */
export function describe(incident: Incident, limit = 160): string {
  const text = incident.summary;
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[.,;:]$/, "")}…`;
}

function keywords(incident: Incident): string[] {
  return [
    "agentic AI incident",
    "AI safety",
    "AI agents",
    `${SETTING_LABEL[incident.setting].toLowerCase()} incident`,
    getTier(incident.result.tier, incident.rubricVersion).name,
  ];
}

/** Images are left out: the route's opengraph-image file supplies them. */
export function incidentMetadata(incident: Incident): Metadata {
  const path = incidentPath(incident.id);
  const title = incident.title;
  const description = describe(incident);
  return {
    title,
    description,
    keywords: keywords(incident),
    category: "AI safety",
    alternates: { canonical: path, types: FEED_ALTERNATES },
    openGraph: {
      type: "article",
      siteName: SITE.name,
      locale: "en_US",
      url: path,
      title,
      description,
      publishedTime: incident.published,
      modifiedTime: incident.updated ?? incident.published,
      authors: [absoluteUrl("/about")],
      section: "Incident archive",
      tags: keywords(incident),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export function incidentJsonLd(incident: Incident) {
  const url = absoluteUrl(incidentPath(incident.id));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        url,
        mainEntityOfPage: url,
        headline: incident.title,
        description: describe(incident),
        abstract: incident.summary,
        image: `${url}/opengraph-image`,
        datePublished: incident.published,
        dateModified: incident.updated ?? incident.published,
        author: PERSON_REF,
        publisher: PERSON_REF,
        inLanguage: "en",
        isAccessibleForFree: true,
        articleSection: "Incident archive",
        keywords: keywords(incident),
        isPartOf: { "@id": ARCHIVE_ID },
        citation: incident.sources.map((s) => ({
          "@type": "CreativeWork",
          name: s.title,
          url: s.url,
          datePublished: s.date,
          publisher: { "@type": "Organization", name: s.outlet },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          {
            "@type": "ListItem",
            position: 2,
            name: "Incidents",
            item: absoluteUrl("/rubric/compare"),
          },
          { "@type": "ListItem", position: 3, name: incident.title, item: url },
        ],
      },
    ],
  };
}

export function archiveJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": ARCHIVE_ID,
    url: absoluteUrl("/rubric/compare"),
    name: FEED_TITLE,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    publisher: PERSON_REF,
    blogPost: getIncidents().map((i) => ({
      "@type": "BlogPosting",
      headline: i.title,
      url: absoluteUrl(incidentPath(i.id)),
      datePublished: i.published,
      author: PERSON_REF,
    })),
  };
}

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function incidentFeed(): string {
  const items = getIncidents().map((i) => {
    const url = absoluteUrl(incidentPath(i.id));
    return [
      "<item>",
      `<title>${escapeXml(i.title)}</title>`,
      `<link>${url}</link>`,
      `<guid>${url}</guid>`,
      `<pubDate>${new Date(`${i.published}T00:00:00Z`).toUTCString()}</pubDate>`,
      `<description>${escapeXml(i.summary)}</description>`,
      "</item>",
    ].join("");
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>',
    `<title>${escapeXml(FEED_TITLE)}</title>`,
    `<link>${absoluteUrl("/rubric/compare")}</link>`,
    `<atom:link href="${absoluteUrl(FEED_PATH)}" rel="self" type="application/rss+xml"/>`,
    "<description>Reported agentic AI incidents, each placed on the diagnostic audit rubric.</description>",
    "<language>en-us</language>",
    ...items,
    "</channel></rss>",
  ].join("\n");
}
