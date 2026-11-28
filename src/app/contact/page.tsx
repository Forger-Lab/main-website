import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { contactSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";
import InnerShell from "@/components/InnerShell";
import AuditForm from "@/components/AuditForm";
import {
  AUDIT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
  LINKEDIN,
  WHATSAPP_URL,
} from "@/lib/site";
import { MARKETS } from "@/lib/cases";

export const metadata: Metadata = buildMetadata({
  title: "Contact & Free System Audit",
  description:
    "Ready to grow? Reach out to SolvoLab directly or send us a quick note below.",
  path: "/contact",
});

export default function Contact() {
  return (
    <InnerShell>
      <JsonLd data={contactSchema()} />
      <section className="contact-page">
        <div className="container">
          <div className="contact-split">
            <div className="contact-main">
              <header className="contact-head">
                <h1>
                  Ready to <span className="hero-accent">grow?</span>
                </h1>
                <p className="contact-sub">
                  Let&apos;s start a conversation — fill out the form and we&apos;ll get back to
                  you within one business day.
                </p>
              </header>

              <AuditForm />
            </div>

            <aside className="contact-card glass" aria-label="Direct contact details">
              <div className="contact-info-group">
                <h2>Call or WhatsApp</h2>
                <p>Call or message our team directly.</p>
                <div className="contact-info-links">
                  <a className="contact-link" href={`tel:${CONTACT_PHONE_TEL}`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
                    </svg>
                    <span>{CONTACT_PHONE_DISPLAY}</span>
                  </a>
                  <a
                    className="contact-link"
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
                    </svg>
                    <span>Message on WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="contact-info-group">
                <h2>Chat with us</h2>
                <p>Prefer email or LinkedIn?</p>
                <div className="contact-info-links">
                  <a className="contact-link" href={`mailto:${AUDIT_EMAIL}`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m22 2-7 20-4-9-9-4Z" />
                      <path d="M22 2 11 13" />
                    </svg>
                    <span>{AUDIT_EMAIL}</span>
                  </a>
                  <a
                    className="contact-link"
                    href={LINKEDIN}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" />
                      <rect x="2" y="9" width="4" height="12" />
                      <circle cx="4" cy="4" r="2" />
                    </svg>
                    <span>Message us on LinkedIn</span>
                  </a>
                </div>
              </div>

              <p className="contact-markets">Serving {MARKETS.join(" · ")}</p>
            </aside>
          </div>
        </div>
      </section>
    </InnerShell>
  );
}
