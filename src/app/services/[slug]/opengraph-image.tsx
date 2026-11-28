import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { serviceBySlug, SERVICES } from "@/lib/services";

export const alt = "SolvoLab Service";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const markBase64 = readFileSync(join(process.cwd(), "public/brand/original/mark.png")).toString("base64");
const markSrc = `data:image/png;base64,${markBase64}`;

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = serviceBySlug(slug);
  const name = service?.name ?? "Services";
  const eyebrow = service ? `Capabilities · ${service.eyebrow}` : "Capabilities";
  const title = service?.title ?? "Connected systems for growth, operations, and scale.";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#140B1E",
          color: "#F7F3EE",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <img src={markSrc} alt="" width={50} height={46} />
            <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "0.06em" }}>SOLVOLAB</span>
          </div>
          <span
            style={{
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#F488E1",
            }}
          >
            {eyebrow}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "1000px" }}>
          <div style={{ width: 112, height: 4, background: "#C92EAE", display: "flex" }} />
          <div style={{ fontSize: 30, fontWeight: 700, color: "#F488E1", display: "flex" }}>{name}</div>
          <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.03em", display: "flex" }}>
            {title}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(247, 243, 238, 0.16)",
            paddingTop: "24px",
            fontSize: 18,
            color: "#D8D0E3",
          }}
        >
          <span>Diagnose · Build · Connect · Improve</span>
          <span style={{ color: "#F488E1", fontWeight: 700 }}>www.solvolab.com</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
