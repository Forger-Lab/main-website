type DiagramConfig = {
  kicker: string;
  pill: string;
  nodes: { label: string; tag: string; tone?: "signal" | "accent" }[];
  metric: string;
  caption: string;
};

const DIAGRAMS: Record<string, DiagramConfig> = {
  "web-development": {
    kicker: "Web system",
    pill: "Speed + conversion",
    nodes: [
      { label: "Conversion-first architecture", tag: "01 Build", tone: "signal" },
      { label: "Online registration & storefront", tag: "02 Convert" },
      { label: "Direct CRM & analytics sync", tag: "03 Connect", tone: "accent" },
    ],
    metric: "$9K+ tuition",
    caption: "From zero in 6 months · ArchiTech Institute",
  },
  seo: {
    kicker: "Search system",
    pill: "Organic + AI search",
    nodes: [
      { label: "Technical & local foundation", tag: "01 Audit", tone: "signal" },
      { label: "Regional intent pages", tag: "02 Build" },
      { label: "CRM pipeline capture", tag: "03 Connect", tone: "accent" },
    ],
    metric: "5–6 / mo",
    caption: "High-ticket leads · Vigilant Security",
  },
  "social-media": {
    kicker: "Demand system",
    pill: "Paid + organic",
    nodes: [
      { label: "Credible brand channels", tag: "01 Setup", tone: "signal" },
      { label: "Targeted buyer campaigns", tag: "02 Launch" },
      { label: "Instant CRM qualification", tag: "03 Capture", tone: "accent" },
    ],
    metric: "$0.36 / lead",
    caption: "~500 leads on <$200 · Allied College",
  },
  "ai-automation": {
    kicker: "Operations system",
    pill: "Human in the loop",
    nodes: [
      { label: "Intake & enquiry routing", tag: "01 Map", tone: "signal" },
      { label: "Automated AI review", tag: "02 Run" },
      { label: "Role-based escalation", tag: "03 Resolve", tone: "accent" },
    ],
    metric: "100% of ~2,000 hrs",
    caption: "Audited automatically · Noon Academy",
  },
};

export default function ServiceDiagram({ slug, compact = false }: { slug: string; compact?: boolean }) {
  const d = DIAGRAMS[slug] ?? DIAGRAMS["ai-automation"];
  return (
    <div className={`svc-diagram${compact ? " compact" : ""}`} aria-hidden="true">
      <div className="svc-diag-head">
        <span className="svc-diag-kicker">{d.kicker}</span>
        <span className="svc-diag-pill"><i />{d.pill}</span>
      </div>
      <div className="svc-diag-nodes">
        {d.nodes.map((n) => (
          <div
            key={n.label}
            className={`svc-diag-node${n.tone === "signal" ? " is-signal" : n.tone === "accent" ? " is-accent" : ""}`}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.55rem" }}>
              <span className="dot" />
              {n.label}
            </span>
            <span style={{ fontSize: "0.7rem", opacity: 0.78 }}>{n.tag}</span>
          </div>
        ))}
      </div>
      <div className="svc-diag-foot">
        <b>{d.metric}</b>
        <span>{d.caption}</span>
      </div>
    </div>
  );
}
