import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { caseBySlug, CASES } from "@/lib/cases";

export const alt = "SolvoLab Case Study";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const markBase64 = readFileSync(join(process.cwd(), "public/brand/original/mark.png")).toString("base64");
const markSrc = `data:image/png;base64,${markBase64}`;

export function generateStaticParams() {
  return CASES.map((c) => ({ slug: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = caseBySlug(slug);
  const client = item?.name ?? "Client Case Study";
  const meta = item ? `${item.market} · ${item.sector}` : "Case Study";
  const headline = item?.title ?? "Measurable outcomes from connected systems";
  const statVal = item?.stat.value ?? "SolvoLab";
  const statLabel = item?.stat.label ?? "Client work";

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
            Case Study · {meta}
          </span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "48px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "700px" }}>
            <div style={{ width: 112, height: 4, background: "#C92EAE", display: "flex" }} />
            <div style={{ fontSize: 26, fontWeight: 700, color: "#D8D0E3", display: "flex" }}>{client}</div>
            <div style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.03em", display: "flex" }}>
              {headline}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              padding: "28px 32px",
              borderRadius: "20px",
              background: "rgba(255, 255, 255, 0.06)",
              border: "2px solid #C92EAE",
              minWidth: "280px",
            }}
          >
            <span style={{ fontSize: 58, fontWeight: 700, lineHeight: 1, color: "#FFFFFF" }}>{statVal}</span>
            <span style={{ fontSize: 18, color: "#F488E1", fontWeight: 600, marginTop: "10px" }}>{statLabel}</span>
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
          <span>Reliable systems for business growth</span>
          <span style={{ color: "#F488E1", fontWeight: 700 }}>www.solvolab.com</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
