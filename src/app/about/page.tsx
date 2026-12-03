import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { aboutSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";
import InnerShell from "@/components/InnerShell";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";
import { MARKETS } from "@/lib/cases";
import { SERVICES } from "@/lib/services";

export const metadata: Metadata = buildMetadata({
  title: "About",
  description: "SolvoLab is a business growth and scaling consultancy powered by technology, AI, and execution — not a generic agency or software house.",
  path: "/about",
});

const CONSTRAINTS = [
  "Leads are lost",
  "Systems do not communicate",
  "Manual work is increasing",
  "Reporting is fragmented",
  "AI lacks structure",
  "Growth creates complexity",
];

export default function About() {
  return (
    <InnerShell>
      <JsonLd data={aboutSchema()} />
      <PageHero
        variant="dark"
        title={<>Growth is a systems problem.</>}
        lede="We work with businesses in the UK & Ireland, Saudi Arabia, the UAE and Pakistan. We find what is holding growth back, usually something between the website, the leads and the people following them up, and build what fixes it."
        aside={
          <div className="hero-frame">
            <span className="hero-frame-label">So far</span>
            <ul className="hero-results">
              <li><Link href="/work"><b>6</b><span>Client engagements<small>Education, security, retail, food</small></span></Link></li>
              <li><Link href="/work"><b>{MARKETS.length}</b><span>Markets<small>{MARKETS.join(" · ")}</small></span></Link></li>
              <li><Link href="/services"><b>{SERVICES.length}</b><span>Disciplines under one roof<small>{SERVICES.map((x) => x.name).join(" · ")}</small></span></Link></li>
            </ul>
          </div>
        }
      />

      <section className="section tight">
        <div className="container">
          <div className="sec-head">
            <h2>Not an agency. Not a software house.</h2>
            <p>Growing companies usually end up hiring a web developer, a marketing agency, a CRM consultant and an automation vendor, then spend their own time making the four talk to each other. We are one team that starts from the business problem and builds across all of it, so nothing falls between the seams.</p>
          </div>
        </div>
      </section>

      <section className="section tight band-warm">
        <div className="container">
          <div className="sec-head">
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
          <Reveal>
            <div className="panel statement-panel">
              <p className="statement-quote">We do not sell technology for technology&apos;s sake.</p>
              <p>We help businesses understand what is holding them back, then use strategy, technology, AI, and execution to build a better system. <strong className="statement-foot">Because reliable systems create room to grow.</strong></p>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </InnerShell>
  );
}
