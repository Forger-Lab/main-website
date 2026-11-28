import Button from "./Button";
import Reveal from "./Reveal";
import { AUDIT_EMAIL } from "@/lib/site";

export default function CtaBand({
  eyebrow = "Next step",
  title = "Find the constraint. Fix what matters.",
  text = "Share your website and current bottleneck. We'll review your acquisition, lead handling, and internal workflows, then send back what to fix first — plain English, no pitch deck.",
}: {
  eyebrow?: string;
  title?: string;
  text?: string;
}) {
  return (
    <section className="section ctaband">
      <div className="container">
        <Reveal>
          <div className="panel cta-panel">
            <div>
              <span className="eyebrow">{eyebrow}</span>
              <h2>{title}</h2>
              <p>{text}</p>
            </div>
            <div className="cta-actions">
              <Button href="/contact">Start a conversation</Button>
              <span className="note">
                Direct email: <a href={`mailto:${AUDIT_EMAIL}`}>{AUDIT_EMAIL}</a> · solvolab.com
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
