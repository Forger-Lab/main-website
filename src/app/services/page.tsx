import type { Metadata } from "next";
import Link from "next/link";
import { caseBySlug } from "@/lib/cases";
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

const RESULTS = [
  { slug: "architech-institute", service: "Web" },
  { slug: "vigilant-security", service: "SEO" },
  { slug: "allied-college", service: "Social" },
  { slug: "noon-academy", service: "Automation" },
];

export default function Services() {
  return (
    <InnerShell>
      <JsonLd data={servicesIndexSchema()} />
      <PageHero
        variant="dark"
        title={<>One system, not four vendors.</>}
        lede="Most growth problems sit in the gaps between tools: leads that go nowhere, follow-up that depends on someone remembering, reports stitched together by hand. We start with the gap costing you most and build what closes it."
        aside={
          <div className="hero-frame">
            <span className="hero-frame-label">What it has done so far</span>
            <ul className="hero-results">
              {RESULTS.map((r) => {
                const c = caseBySlug(r.slug);
                if (!c) return null;
                return (
                  <li key={c.slug}>
                    <Link href={`/work/${c.slug}`}>
                      <b>{c.stat.value}</b>
                      <span>{c.stat.label}<small>{c.name} · {r.service}</small></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        }
      />

      <section className="section tight">
        <div className="container">
          <div className="sec-head">
            <h2>Four disciplines, one connected pipeline.</h2>
            <p>Start with the constraint holding growth back today, or connect your website, search, demand, and operations into a single system.</p>
          </div>
          <Reveal className="svc-list" stagger>
            {SERVICES.map((s) => (
              <Link href={`/services/${s.slug}`} key={s.slug} className="svc glass">
                <ServiceDiagram slug={s.slug} compact />
                <div className="svc-body">
                  <h3>{s.name}</h3>
                  <p>{s.short}</p>
                  <ul>{s.gives.slice(0, 3).map((g) => <li key={g.t}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8" /></svg>{g.t}</li>)}</ul>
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
