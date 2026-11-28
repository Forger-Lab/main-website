import type { Metadata } from "next";
import Link from "next/link";
import { SERVICES } from "@/lib/services";
import { buildMetadata } from "@/lib/seo";
import { servicesIndexSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";
import InnerShell from "@/components/InnerShell";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";
import ServiceDiagram from "@/components/ServiceDiagram";

export const metadata: Metadata = buildMetadata({
  title: "Services",
  description:
    "Web development, SEO, social media, and AI & automation structured around measurable business outcomes rather than disconnected tools.",
  path: "/services",
});

const AI_OUTCOMES = [
  "Better decisions",
  "Less repetitive work",
  "Scalable processes",
  "Intelligent workflows",
  "Clearer information",
  "Improved customer experience",
];

export default function Services() {
  return (
    <InnerShell>
      <JsonLd data={servicesIndexSchema()} />
      <PageHero
        variant="dark"
        eyebrow="Capabilities"
        title={<>Lead with the business <span className="hero-accent">outcome</span>.</>}
        lede="The service does not lead the brand — the business need does. We combine websites, search, demand, and practical automation into one connected system."
        aside={
          <div className="hero-frame">
            <span className="hero-frame-label">Brand architecture</span>
            <div className="hero-arch-item">
              <small>Category</small>
              <b>Business growth &amp; technology consultancy</b>
            </div>
            <div className="hero-arch-item is-featured">
              <small>Position</small>
              <b>Connected systems for growth, operations and scale</b>
            </div>
            <div className="hero-arch-item">
              <small>Difference</small>
              <b>Business thinking and technology execution under one roof</b>
            </div>
          </div>
        }
      />

      <section className="section tight">
        <div className="container">
          <div className="sec-head">
            <span className="eyebrow">Core systems</span>
            <h2>Four disciplines, one connected pipeline.</h2>
            <p>Start with the constraint holding growth back today, or connect your website, search, demand, and operations into a single system.</p>
          </div>
          <Reveal className="svc-list" stagger>
            {SERVICES.map((s, n) => (
              <Link href={`/services/${s.slug}`} key={s.slug} className="svc glass">
                <ServiceDiagram slug={s.slug} compact />
                <div className="svc-body">
                  <span className="eyebrow">0{n + 1} · {s.eyebrow}</span>
                  <h3>{s.name}</h3>
                  <p>{s.short}</p>
                  <ul>{s.gives.slice(0, 3).map((g) => <li key={g.t}><i aria-hidden="true">✓</i>{g.t}</li>)}</ul>
                  <span className="ccard-link">View approach <i aria-hidden="true">→</i></span>
                </div>
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section tight band-warm">
        <div className="container">
          <div className="sec-head">
            <span className="eyebrow">AI is a capability</span>
            <h2>Business improvement is the outcome.</h2>
            <p>We use AI and automation where they clearly create leverage, efficiency, insight, or scale — never as generic hype.</p>
          </div>
          <Reveal className="constraint-grid" stagger>
            {AI_OUTCOMES.map((item) => (
              <div className="constraint-item" key={item}><i aria-hidden="true" /><span>{item}</span></div>
            ))}
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </InnerShell>
  );
}
