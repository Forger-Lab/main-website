import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { legalSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";
import InnerShell from "@/components/InnerShell";
import PageHero from "@/components/PageHero";
import { AUDIT_EMAIL } from "@/lib/site";

const PRIVACY_DESCRIPTION =
  "How SolvoLab collects, uses, shares, and protects personal information across our website, growth consultancy, and AI automation services.";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: PRIVACY_DESCRIPTION,
  path: "/privacy",
  type: "article",
});

export default function Privacy() {
  return (
    <InnerShell>
      <JsonLd data={legalSchema("/privacy", "Privacy Policy", PRIVACY_DESCRIPTION)} />
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy."
        lede="Effective date: November 28, 2026. How SolvoLab collects, uses, and protects your information across solvolab.com and our consultancy services."
      />
      <section className="section tight">
        <div className="container narrow">
          <div className="glass card-accent legal legal-box">
            <p>
              SolvoLab (&ldquo;SolvoLab,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) is a business growth and technology consultancy delivering web development, SEO, paid social acquisition, CRM capture, and AI workflow automation for growing companies. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit solvolab.com (the &ldquo;Site&rdquo;), contact us, or engage our services (collectively, the &ldquo;Services&rdquo;).
            </p>

            <h2>1. Information we collect</h2>
            <ul>
              <li>
                <strong>Information you provide.</strong> When you request a system audit or contact us by form or email, we collect your name, company name, work email address, website URL, and details about your operational or growth bottlenecks. If you engage us as a client, we also collect business contact details, billing information, and operational data required to deliver the Services.
              </li>
              <li>
                <strong>Information collected automatically.</strong> When you visit the Site, our analytics providers may collect technical data such as browser type, device information, referring pages, approximate region, and page interactions.
              </li>
            </ul>

            <h2>2. How we use your information</h2>
            <ul>
              <li>To review your website, search presence, and workflow request and respond with your system audit.</li>
              <li>To deliver, operate, maintain, secure, and improve the Site and Services.</li>
              <li>To communicate with you about engagements, project updates, and relevant follow-ups.</li>
              <li>To detect and prevent spam, abuse, or security issues and comply with applicable legal obligations.</li>
            </ul>

            <h2>3. Legal bases for processing (EEA/UK)</h2>
            <p>
              Where the EU GDPR or UK GDPR applies, we process personal data on the bases of: your consent; performance of a contract or steps prior to entering into a contract; our legitimate interests in operating and improving our consultancy; and compliance with legal obligations.
            </p>

            <h2>4. How we share information</h2>
            <p>
              We do not sell your personal information. We share information only with trusted service providers acting under appropriate confidentiality and data-protection terms, including:
            </p>
            <ul>
              <li>Hosting, infrastructure, and email providers that operate the Site and our client communications.</li>
              <li>Analytics services (Google Analytics 4 and Ahrefs Web Analytics) used to measure Site traffic and performance.</li>
              <li>CRM and workflow platforms configured on your behalf when you engage us to connect your pipeline.</li>
              <li>Professional advisors or authorities where required by law or to protect legal rights.</li>
            </ul>

            <h2>5. AI &amp; automation services</h2>
            <p>
              When we build and operate AI pipelines, intake routing, or automations for a client, we may process personal data belonging to that client&apos;s applicants, leads, or end users strictly on the client&apos;s instructions. In those engagements, the client is the data controller and SolvoLab acts as a data processor. We never use proprietary client records, recordings, or end-user data to train public or general-purpose AI models, and we configure third-party AI providers under their applicable enterprise or API data-handling terms.
            </p>

            <h2>6. Cookies and analytics</h2>
            <p>
              The Site uses Google Analytics 4 and Ahrefs Web Analytics to understand aggregate site traffic, referral sources, and page performance. You can control or block cookies at any time through your browser settings.
            </p>

            <h2>7. Data retention</h2>
            <p>
              We retain personal information only for as long as necessary to fulfill the purposes described in this Policy, deliver active client engagements, comply with legal obligations, resolve disputes, and enforce our agreements. When no longer needed, we delete or anonymize it.
            </p>

            <h2>8. Data security</h2>
            <p>
              We apply reasonable administrative, technical, and organizational safeguards to protect personal information. No method of internet transmission or electronic storage is completely secure, so we cannot guarantee absolute security.
            </p>

            <h2>9. International transfers</h2>
            <p>
              We serve clients across the UK &amp; Ireland, Saudi Arabia, the UAE, and Pakistan, and our service providers may process data across jurisdictions. Where required by law, we rely on recognized transfer safeguards such as Standard Contractual Clauses.
            </p>

            <h2>10. Your rights</h2>
            <p>
              Depending on where you live, you may have rights to access, correct, delete, or export your personal information, object to or restrict processing, or withdraw consent. California residents also have rights under the CCPA/CPRA, including the right to know, delete, and opt out of any &ldquo;sale&rdquo; or &ldquo;sharing&rdquo; of personal information (we do not sell or share personal information as defined under CCPA/CPRA). To exercise any right, email <a href={`mailto:${AUDIT_EMAIL}`}>{AUDIT_EMAIL}</a>.
            </p>

            <h2>11. Third-party links</h2>
            <p>
              The Site may link to external websites or services we do not control, such as LinkedIn. This Policy does not apply to those external sites; please review their privacy policies separately.
            </p>

            <h2>12. Children&apos;s privacy</h2>
            <p>
              The Site and Services are intended for businesses and are not directed to individuals under 16. We do not knowingly collect personal information from children.
            </p>

            <h2>13. Changes to this Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. The effective date above reflects the latest revision.
            </p>

            <h2>14. Contact us</h2>
            <p>
              If you have questions or requests regarding this Privacy Policy or your personal information, contact us at <a href={`mailto:${AUDIT_EMAIL}`}>{AUDIT_EMAIL}</a>.
            </p>
          </div>
        </div>
      </section>
    </InnerShell>
  );
}
