import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { legalSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";
import InnerShell from "@/components/InnerShell";
import PageHero from "@/components/PageHero";
import { AUDIT_EMAIL } from "@/lib/site";

const TERMS_DESCRIPTION =
  "The terms governing your use of the SolvoLab website and consultancy services, including scope, deliverables ownership, AI systems, and liability.";

export const metadata: Metadata = buildMetadata({
  title: "Terms of Service",
  description: TERMS_DESCRIPTION,
  path: "/terms",
  type: "article",
});

export default function Terms() {
  return (
    <InnerShell>
      <JsonLd data={legalSchema("/terms", "Terms of Service", TERMS_DESCRIPTION)} />
      <PageHero
        eyebrow="Legal"
        title="Terms of Service."
        lede="Effective date: November 28, 2026. The terms that govern your use of solvolab.com and SolvoLab consultancy engagements."
      />
      <section className="section tight">
        <div className="container narrow">
          <div className="glass card-accent legal legal-box">
            <p>
              These Terms of Service (&ldquo;Terms&rdquo;) govern your use of solvolab.com (the &ldquo;Site&rdquo;) and the consultancy and implementation services provided by SolvoLab (&ldquo;SolvoLab,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;), including web development, SEO, social media acquisition, CRM architecture, workflow automation, and custom AI systems (collectively, the &ldquo;Services&rdquo;). By using the Site or engaging the Services, you agree to these Terms.
            </p>

            <h2>1. Engagements &amp; scope</h2>
            <p>
              Initial site and workflow reviews are offered without obligation. Each formal client engagement is defined by a written scope agreed before work begins (a proposal, statement of work, or equivalent). Where a written scope document conflicts with these Terms, the scope document controls for that engagement.
            </p>

            <h2>2. Fees &amp; payment</h2>
            <ul>
              <li>
                <strong>Structure.</strong> Engagements are structured around agreed build, implementation, or ongoing optimisation phases as specified in your written scope.
              </li>
              <li>
                <strong>Invoicing.</strong> Fees are invoiced according to the schedule in your scope document. Any third-party platform or media spend costs are set out transparently in advance.
              </li>
              <li>
                <strong>Late payment.</strong> We may pause Services on accounts with overdue balances after reasonable written notice.
              </li>
            </ul>

            <h2>3. Ownership of deliverables &amp; data</h2>
            <p>
              Upon payment of applicable fees, you own the deliverables created specifically for your business—including your website, CRM configuration, workflows, and content—and you retain full ownership of your business and customer data. Wherever practical, we build on accounts registered directly to your business. If an engagement ends, we hand over access and documentation. We retain ownership of our pre-existing tools, frameworks, and know-how.
            </p>

            <h2>4. Client responsibilities</h2>
            <ul>
              <li>Provide timely access, approvals, and accurate business information reasonably required to deliver the Services.</li>
              <li>Ensure materials and brand assets supplied to us do not infringe third-party intellectual property rights.</li>
              <li>Comply with laws applicable to your industry and markets, including privacy, telemarketing, and messaging consent rules.</li>
            </ul>

            <h2>5. AI &amp; automation services</h2>
            <p>
              AI workflows, auditing pipelines, and automated routing operate according to the rules and human-in-the-loop approvals agreed with your team. Because AI outputs can occasionally require review, your team remains responsible for reviewing business-critical escalations and approvals. Case studies on this Site reflect specific historical engagements and are not a guarantee of identical results.
            </p>

            <h2>6. Term &amp; termination</h2>
            <p>
              Either party may end an ongoing engagement with written notice as set out in the scope document. On termination, you pay for work performed to date and we hand over completed deliverables, access, and documentation without long-term lock-in beyond the agreed notice period.
            </p>

            <h2>7. Warranties &amp; disclaimers</h2>
            <p>
              We deliver Services with reasonable skill and care. Except as expressly stated in a signed scope document, the Site and Services are provided &ldquo;as is&rdquo; without implied warranties, and we do not warrant specific search rankings, ad costs, or revenue outcomes.
            </p>

            <h2>8. Limitation of liability</h2>
            <p>
              To the maximum extent permitted by law, neither party is liable for indirect, incidental, or consequential damages, and SolvoLab&apos;s total aggregate liability arising out of an engagement is limited to the fees paid by you to SolvoLab in the three (3) months preceding the claim.
            </p>

            <h2>9. Governing law</h2>
            <p>
              These Terms are governed by the laws of the State of Wyoming, USA, without regard to conflict-of-law principles, unless your signed scope document specifies another jurisdiction.
            </p>

            <h2>10. Changes to these Terms</h2>
            <p>
              We may update these Terms from time to time. The effective date above reflects the latest revision; continued use of the Site or Services after changes take effect constitutes acceptance.
            </p>

            <h2>11. Contact</h2>
            <p>
              Questions about these Terms can be sent to <a href={`mailto:${AUDIT_EMAIL}`}>{AUDIT_EMAIL}</a>.
            </p>
          </div>
        </div>
      </section>
    </InnerShell>
  );
}
