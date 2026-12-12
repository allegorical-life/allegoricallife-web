import type { MetadataRoute } from "next";

import { SITE } from "@/lib/site";

const ROUTES = ["/", "/rubric", "/rubric/compare", "/paper", "/quick-start", "/provenance", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((path) => ({
    url: `${SITE.url}${path === "/" ? "" : path}`,
    changeFrequency: "monthly",
    priority: path === "/" || path === "/rubric" ? 1 : 0.7,
  }));
}
