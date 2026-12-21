import type { MetadataRoute } from "next";

import { LAST_REVIEWED, getIncidents, incidentPath } from "@/lib/incidents/incidents";
import { PAPER_PDF_URL } from "@/lib/paper";
import { PAPER_MODIFIED, absoluteUrl } from "@/lib/seo";
import { NAV } from "@/lib/site";

/** Dates are listed only where the content records one. */
const LAST_MODIFIED: Record<string, string> = {
  "/rubric": PAPER_MODIFIED,
  "/paper": PAPER_MODIFIED,
  "/quick-start": PAPER_MODIFIED,
  "/rubric/compare": LAST_REVIEWED,
  [PAPER_PDF_URL]: PAPER_MODIFIED,
};

export default function sitemap(): MetadataRoute.Sitemap {
  const incidents: MetadataRoute.Sitemap = getIncidents().map((i) => ({
    url: absoluteUrl(incidentPath(i.id)),
    lastModified: i.updated ?? i.published,
    changeFrequency: "yearly",
    priority: 0.6,
  }));
  const pages: MetadataRoute.Sitemap = [...NAV.map((n) => n.href), PAPER_PDF_URL].map((path) => ({
    url: absoluteUrl(path),
    lastModified: LAST_MODIFIED[path],
    changeFrequency: "monthly",
    priority: path === "/" || path === "/rubric" || path === "/paper" ? 1 : 0.7,
  }));
  return [...pages, ...incidents];
}
