import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { ImageResponse } from "@vercel/og";
import type { Case } from "./cases";
import type { Service } from "./services";

const mark = readFileSync(join(process.cwd(), "public/brand/original/mark.png")).toString("base64");
const markSrc = `data:image/png;base64,${mark}`;

const BRIGHT = "#D8C4FC";
const MUTED = "#D3CCDB";
const rule = <div style={{ width: 112, height: 4, background: "#D8C4FC", display: "flex" }} />;

type FrameProps = { kicker: string; footer: string; large?: boolean; children: ReactNode };

/** 1200×630 social card: logo and kicker on top, content in the middle, footer line below. */
function render({ kicker, footer, large = false, children }: FrameProps) {
  return new ImageResponse(
    (
      <div
        style={{
          boxSizing: "border-box",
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
            <img src={markSrc} alt="" width={large ? 54 : 50} height={large ? 50 : 46} />
            <span style={{ fontSize: large ? 28 : 26, fontWeight: 800, letterSpacing: "0.06em" }}>SOLVOLAB</span>
          </div>
          <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: BRIGHT }}>
            {kicker}
          </span>
        </div>

        {children}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(246, 245, 241, 0.16)",
            paddingTop: "24px",
            fontSize: 18,
            color: MUTED,
          }}
        >
          <span>{footer}</span>
          <span style={{ color: BRIGHT, fontWeight: 700 }}>www.solvolab.com</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}

export const siteCard = () =>
  render({
    large: true,
    kicker: "Business Growth & Systems Consultancy",
    footer: "UK & Ireland · Saudi Arabia · UAE · Pakistan",
    children: (
      <div style={{ display: "flex", flexDirection: "column", gap: "22px", maxWidth: "980px" }}>
        {rule}
        <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.06, letterSpacing: "-0.03em", display: "flex" }}>
          Reliable systems for business growth.
        </div>
        <div style={{ fontSize: 26, color: MUTED, lineHeight: 1.4, display: "flex" }}>
          Websites, SEO, paid social, CRM capture, and practical AI automation under one roof.
        </div>
      </div>
    ),
  });

export const serviceCard = (service: Service) =>
  render({
    kicker: `Capabilities · ${service.eyebrow}`,
    footer: "Diagnose · Build · Connect · Improve",
    children: (
      <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "1000px" }}>
        {rule}
        <div style={{ fontSize: 30, fontWeight: 700, color: BRIGHT, display: "flex" }}>{service.name}</div>
        <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.03em", display: "flex" }}>
          {service.title}
        </div>
      </div>
    ),
  });

export const caseCard = (item: Case) =>
  render({
    kicker: `Case Study · ${item.market} · ${item.sector}`,
    footer: "Reliable systems for business growth",
    children: (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "48px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "700px" }}>
          {rule}
          <div style={{ fontSize: 26, fontWeight: 700, color: MUTED, display: "flex" }}>{item.name}</div>
          <div style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.03em", display: "flex" }}>
            {item.title}
          </div>
        </div>
        <div
          style={{
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            padding: "28px 32px",
            borderRadius: "20px",
            background: "rgba(255, 255, 255, 0.06)",
            border: "2px solid #D8C4FC",
            minWidth: "280px",
          }}
        >
          <span style={{ fontSize: 58, fontWeight: 700, lineHeight: 1, color: "#FFFFFF" }}>{item.stat.value}</span>
          <span style={{ fontSize: 18, color: BRIGHT, fontWeight: 600, marginTop: "10px" }}>{item.stat.label}</span>
        </div>
      </div>
    ),
  });
