import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { contactSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";
import InnerShell from "@/components/InnerShell";
import PageHero from "@/components/PageHero";
import AuditForm from "@/components/AuditForm";
import { AUDIT_EMAIL, LINKEDIN } from "@/lib/site";
import { MARKETS } from "@/lib/cases";

export const metadata: Metadata = buildMetadata({
  title: "Contact & Free System Audit",
  description: "Start a conversation with SolvoLab. Share your website and bottleneck to see what could move the needle first.",
  path: "/contact",
});

export default function Contact() {
  return (
    <InnerShell>
      <JsonLd data={contactSchema()} />
      <PageHero
        eyebrow="Start a conversation"
        title={<>Let&apos;s look at the <span className="hero-accent">system</span>.</>}
        lede="Tell us about your business and what feels stuck. We'll review your website, acquisition, and workflows, then send back what we'd fix first — no pitch deck, no obligation."
      />
      <section className="section tight">
        <div className="container contact-grid">
          <AuditForm />
          <aside className="contact-side">
            <div className="glass cs-card">
              <h2>What happens next</h2>
              <ol>
                <li><b>1</b><span>We diagnose your website, search presence, and lead flow.</span></li>
                <li><b>2</b><span>We send back what is holding growth back and what to fix first.</span></li>
                <li><b>3</b><span>You decide what happens next — zero pressure.</span></li>
              </ol>
            </div>
            <div className="cs-card is-dark">
              <h2>Direct contact</h2>
              <p><a href={`mailto:${AUDIT_EMAIL}`}>{AUDIT_EMAIL}</a></p>
              <p><a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></p>
              <p>Serving {MARKETS.join(" · ")}</p>
            </div>
          </aside>
        </div>
      </section>
    </InnerShell>
  );
}
