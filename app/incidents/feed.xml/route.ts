import { incidentFeed } from "@/lib/incidents/seo";

export function GET() {
  return new Response(incidentFeed(), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
