import { ImageResponse } from "next/og";

import { formatDate, getIncident, getIncidents } from "@/lib/incidents/incidents";
import { getTier } from "@allegoricallife/rubric";

export const alt = "An entry in the Allegorical Life archive of agentic AI incidents";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getIncidents().map(({ id }) => ({ id }));
}

export default async function IncidentImage({ params }: { params: Promise<{ id: string }> }) {
  const incident = getIncident((await params).id);
  if (!incident) return new Response("Not found", { status: 404 });
  const tier = getTier(incident.result.tier, incident.rubricVersion);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FAFAFA",
          color: "#18181B",
          padding: 72,
        }}
      >
        <div
          style={{
            height: 12,
            width: "100%",
            background: "linear-gradient(to right, #5B21B6, #2563EB, #0D9473)",
            borderRadius: 6,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: 28, letterSpacing: 4, color: "#52525B", textTransform: "uppercase" }}>
            {`Agentic AI incident · ${formatDate(incident.date)}`}
          </div>
          <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.15 }}>{incident.title}</div>
          <div style={{ fontSize: 34, color: "#5B21B6" }}>{`${tier.label}: ${tier.name}`}</div>
        </div>
        <div style={{ fontSize: 28, color: "#52525B" }}>allegoricallife.org</div>
      </div>
    ),
    size,
  );
}
