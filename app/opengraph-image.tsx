import { ImageResponse } from "next/og";

export const alt = "Allegorical Life & Allegorical Theology: a two-pillar framework for AI agents";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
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
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 28, letterSpacing: 4, color: "#52525B", textTransform: "uppercase" }}>
            A conceptual framework for AI agents
          </div>
          <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.05, display: "flex", flexWrap: "wrap" }}>
            {/* Two whole halves, so the title breaks between them. */}
            <div style={{ display: "flex" }}>
              <span>Allegorical&nbsp;</span>
              <span style={{ color: "#0B7A5F" }}>Life</span>
              <span>&nbsp;&amp;&nbsp;</span>
            </div>
            <div style={{ display: "flex" }}>
              <span>Allegorical&nbsp;</span>
              <span style={{ color: "#5B21B6" }}>Theology</span>
            </div>
          </div>
          <div style={{ fontSize: 36, color: "#52525B" }}>
            Two questions: how could it spread, and how does it stand toward its makers&apos; intent?
          </div>
        </div>
        <div style={{ fontSize: 28, color: "#52525B" }}>
          allegoricallife.org · Preprint, not peer reviewed
        </div>
      </div>
    ),
    size,
  );
}
