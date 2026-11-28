import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { processSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";
import InnerShell from "@/components/InnerShell";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import Faq from "@/components/Faq";
import CtaBand from "@/components/CtaBand";
import { FAQS } from "@/lib/services";

export const metadata: Metadata = buildMetadata({
  title: "How We Work",
  description: "Diagnose before you build: SolvoLab's five-step method from constraint discovery to continuous improvement.",
  path: "/process",
});

const METHOD = [
  { t: "Diagnose", d: "Identify the actual bottleneck in acquisition, follow-up, or internal operations before proposing tools.", o: "Prioritised constraint map", first: true },
  { t: "Prioritize", d: "Rank the changes that unlock commercial movement fastest rather than boiling the ocean.", o: "Clear sequence & scope" },
  { t: "Build", d: "Design and ship the website, search architecture, CRM, or workflow required to remove the friction.", o: "Working system live" },
  { t: "Connect", d: "Link channels, intake, follow-up, and dashboards so information flows without manual retyping.", o: "End-to-end handoffs" },
  { t: "Improve", d: "Measure real business outcomes in plain English and refine as your company scales.", o: "Compounding performance" },
];

const DECISION_ORDER = [
  { n: "01", k: "Outcome", q: "What does the business need to achieve?" },
  { n: "02", k: "Constraint", q: "What is currently getting in the way?" },
  { n: "03", k: "System", q: "What needs to change structurally?" },
  { n: "04", k: "Capability", q: "Which technology enables the change?" },
];

const ENGAGEMENT_STEPS = [
  "Understanding",
  "Constraint",
  "Opportunity",
  "Approach",
  "Scope",
  "Timeline",
  "Investment",
  "Next step",
];

export default function Process() {
  return (
    <InnerShell>
      <JsonLd data={processSchema()} />
      <PageHero
        variant="dark"
        eyebrow="The SolvoLab method"
        title={<>Diagnose before you <span className="hero-accent">build</span>.</>}
        lede="The right technology is selected after the constraint is understood. Business problem → appropriate system → continuous improvement."
        aside={
          <div className="hero-frame">
            <span className="hero-frame-label">Outcome first. Technology last.</span>
            <ol className="hero-flow-list">
              {DECISION_ORDER.map((item, idx) => (
                <li key={item.n} className={idx === 0 ? "is-outcome" : undefined}>
                  <span><strong>{item.k}</strong> — {item.q}</span>
                  <span className="num">{item.n}</span>
                </li>
              ))}
            </ol>
          </div>
        }
      />

      <section className="section tight">
        <div className="container">
          <div className="sec-head">
            <span className="eyebrow">Five-step sequence</span>
            <h2>From constraint to reliable execution.</h2>
            <p>No big-bang launches and no generic templates. We prove value on what matters first, then connect the wider system.</p>
          </div>
          <Reveal className="method-track" stagger>
            {METHOD.map((s, n) => (
              <div className={`method-step${s.first ? " is-first" : ""}`} key={s.t}>
                <span className="n">0{n + 1}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
                <span className="chip soft">{s.o}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section tight band-warm">
        <div className="container">
          <div className="sec-head">
            <span className="eyebrow">How engagements begin</span>
            <h2>Begin with the client.</h2>
            <p>Every proposal and engagement roadmap is structured so you recognise your own business before reading a word about ours.</p>
          </div>
          <Reveal className="engage-strip" stagger>
            {ENGAGEMENT_STEPS.map((step, i) => (
              <div className="engage-pill" key={step}>
                <span>0{i + 1}</span>
                <b>{step}</b>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section tight" id="faq">
        <div className="container narrow">
          <div className="sec-head">
            <span className="eyebrow">Questions</span>
            <h2>Straight answers.</h2>
          </div>
          <Faq items={FAQS} />
        </div>
      </section>

      <CtaBand />
    </InnerShell>
  );
}
