import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "SolvoLab — Reliable systems for business growth";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const markBase64 = readFileSync(join(process.cwd(), "public/brand/original/mark.png")).toString("base64");
const markSrc = `data:image/png;base64,${markBase64}`;

export default function Image() {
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
            <img src={markSrc} alt="" width={54} height={50} />
            <span style={{ fontSize: 28, fontWeight: 800, letterSpacing: "0.06em" }}>SOLVOLAB</span>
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
            Business Growth &amp; Systems Consultancy
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "22px", maxWidth: "980px" }}>
          <div style={{ width: 112, height: 4, background: "#C92EAE", display: "flex" }} />
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.06, letterSpacing: "-0.03em", display: "flex" }}>
            Reliable systems for business growth.
          </div>
          <div style={{ fontSize: 26, color: "#D8D0E3", lineHeight: 1.4, display: "flex" }}>
            Websites, SEO, paid social, CRM capture, and practical AI automation under one roof.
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
          <span>UK &amp; Ireland · Saudi Arabia · UAE · Pakistan</span>
          <span style={{ color: "#F488E1", fontWeight: 700 }}>www.solvolab.com</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
