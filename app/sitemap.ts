import type { MetadataRoute } from "next";

import source from "@/content/v1.3.1/SOURCE.json";
import { LAST_REVIEWED, getIncidents, incidentPath } from "@/lib/incidents/incidents";
import { PAPER_PDF_URL } from "@/lib/paper";
import { absoluteUrl } from "@/lib/seo";
import { NAV } from "@/lib/site";

/** Dates are listed only where the content records one. */
const PAPER_SYNCED = source.syncedAt.slice(0, 10);
const LAST_MODIFIED: Record<string, string> = {
  "/paper": PAPER_SYNCED,
  "/quick-start": PAPER_SYNCED,
  "/rubric/compare": LAST_REVIEWED,
  [PAPER_PDF_URL]: PAPER_SYNCED,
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
