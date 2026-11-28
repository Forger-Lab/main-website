import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { aboutSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";
import InnerShell from "@/components/InnerShell";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";
import { MARKETS } from "@/lib/cases";
import { SERVICES } from "@/lib/services";
import Flags from "@/components/Flags";

export const metadata: Metadata = buildMetadata({
  title: "About",
  description: "SolvoLab is a business growth and scaling consultancy powered by technology, AI, and execution — not a generic agency or software house.",
  path: "/about",
});

const WE_ARE = [
  "Business-first",
  "Systems-oriented",
  "Outcome-focused",
  "End-to-end",
  "Practical",
  "Future-ready",
];

const WE_ARE_NOT = [
  "Software house",
  "Marketing agency",
  "Web development agency",
  "Automation vendor",
  "AI tools reseller",
  "Generic digital agency",
];

const CONSTRAINTS = [
  "Leads are lost",
  "Systems do not communicate",
  "Manual work is increasing",
  "Reporting is fragmented",
  "AI lacks structure",
  "Growth creates complexity",
];

const PERSONALITY = [
  { t: "Intelligent", d: "Understand the real bottleneck before recommending a single tool." },
  { t: "Bold", d: "Challenge assumptions about where growth is actually leaking." },
  { t: "Practical", d: "Build useful systems that work every day over unnecessary complexity." },
  { t: "Forward-looking", d: "Deploy AI where it adds leverage, without the hype." },
  { t: "Reliable", d: "Trusted with commercial systems and operations that matter." },
];

export default function About() {
  return (
    <InnerShell>
      <JsonLd data={aboutSchema()} />
      <PageHero
        variant="dark"
        eyebrow="Brand foundation"
        title={<>Growth is a <span className="hero-accent">systems</span> problem.</>}
        lede="SolvoLab is a business growth and scaling consultancy powered by technology, AI, and execution. We help companies identify what is holding them back and build the systems required to move forward."
        aside={
          <div className="hero-frame">
            <span className="hero-frame-label">How value compounds</span>
            <ol className="hero-flow-list">
              <li><strong>Business thinking</strong><span className="num">01</span></li>
              <li><strong>AI + technology</strong><span className="num">02</span></li>
              <li><strong>Automation</strong><span className="num">03</span></li>
              <li><strong>Execution</strong><span className="num">04</span></li>
              <li className="is-outcome"><strong>Better business outcomes</strong><span className="num">→</span></li>
            </ol>
          </div>
        }
      />

      <section className="section tight">
        <div className="container">
          <div className="sec-head">
            <span className="eyebrow">Positioning</span>
            <h2>Not an agency. Not a software house.</h2>
            <p>Business thinking and technology execution belong under one roof, led by commercial outcomes rather than disconnected deliverables.</p>
          </div>
          <Reveal className="pos-grid" stagger>
            <div className="pos-col is-are">
              <h3>We are</h3>
              <ul className="pos-items">
                {WE_ARE.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div className="pos-col is-not">
              <h3>We are not</h3>
              <ul className="pos-items">
                {WE_ARE_NOT.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section tight band-warm">
        <div className="container">
          <div className="sec-head">
            <span className="eyebrow">Audience</span>
            <h2>Built for ambitious SMEs and growing companies.</h2>
            <p>Our systems are designed to work cleanly for both a 10-person team and a 500-person organisation when these constraints start slowing growth down.</p>
          </div>
          <div className="scale-bar" aria-label="Team size range from 10 people to 500 people">
            <div className="scale-end"><b>10</b><span>people</span></div>
            <div className="scale-line" aria-hidden="true" />
            <div className="scale-end"><b>500</b><span>people</span></div>
          </div>
          <Reveal className="constraint-grid" stagger>
            {CONSTRAINTS.map((c) => (
              <div className="constraint-item" key={c}><i aria-hidden="true" /><span>{c}</span></div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <div className="sec-head">
            <span className="eyebrow">How we think</span>
            <h2>Bold and futuristic, yet commercially credible.</h2>
            <p>Structure, hierarchy, and meaning do more work than visual effects. Every system is built to be intelligent before decorative.</p>
          </div>
          <Reveal className="gives three" stagger>
            {PERSONALITY.map((v, n) => (
              <div className="give glass" key={v.t}>
                <span className="n">0{n + 1}</span>
                <h3>{v.t}</h3>
                <p>{v.d}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <Reveal>
            <div className="panel statement-panel">
              <span className="eyebrow">Master statement</span>
              <p className="statement-quote">We do not sell technology for technology&apos;s sake.</p>
              <p>We help businesses understand what is holding them back, then use strategy, technology, AI, and execution to build a better system. <strong className="statement-foot">Because reliable systems create room to grow.</strong></p>
              <div className="numbers">
                <div><b>6</b><span>Engagements</span></div>
                <div><b>{MARKETS.length}</b><span>Markets</span></div>
                <div><b>{SERVICES.length}</b><span>Core disciplines</span></div>
                <div className="mk">
                  <span>Serving</span>
                  <p className="flagrow">{MARKETS.map((m) => <Flags key={m} market={m} size={26} />)}</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </InnerShell>
  );
}
