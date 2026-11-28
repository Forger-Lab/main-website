import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SERVICES, serviceBySlug } from "@/lib/services";
import { caseBySlug } from "@/lib/cases";
import { buildMetadata } from "@/lib/seo";
import { serviceDetailSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";
import InnerShell from "@/components/InnerShell";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import CaseCard from "@/components/CaseCard";
import Faq from "@/components/Faq";
import CtaBand from "@/components/CtaBand";
import Button from "@/components/Button";
import ServiceDiagram from "@/components/ServiceDiagram";

export function generateStaticParams() { return SERVICES.map((s) => ({ slug: s.slug })); }

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  if (!s) return {};
  return buildMetadata({
    title: s.name,
    description: s.lede,
    path: `/services/${s.slug}`,
    hasCustomOg: true,
  });
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  if (!s) notFound();
  const cases = s.cases.map((c) => caseBySlug(c)!).filter(Boolean);

  return (
    <InnerShell>
      <JsonLd data={serviceDetailSchema(s)} />
      <PageHero
        eyebrow={`Capabilities · ${s.eyebrow}`}
        title={s.title}
        lede={s.lede}
        aside={<ServiceDiagram slug={s.slug} />}
      >
        <Button href="/contact">Let&apos;s look at the system</Button>
        <Button href="/work" ghost>See client work</Button>
      </PageHero>

      <section className="section tight">
        <div className="container">
          <div className="sec-head">
            <span className="eyebrow">System modules</span>
            <h2>What the system delivers.</h2>
          </div>
          <Reveal className="gives" stagger>
            {s.gives.map((g, n) => (
              <div className="give glass" key={g.t}>
                <span className="n">0{n + 1}</span>
                <h3>{g.t}</h3>
                <p>{g.d}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section tight band-warm">
        <div className="container">
          <div className="sec-head">
            <span className="eyebrow">Execution sequence</span>
            <h2>How it rolls out.</h2>
          </div>
          <Reveal className="steps3" stagger>
            {s.steps.map((st, n) => (
              <div className="step3" key={st.t}>
                <b>0{n + 1}</b>
                <h3>{st.t}</h3>
                <p>{st.d}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <div className="sec-head">
            <span className="eyebrow">Proof</span>
            <h2>{s.name} in practice.</h2>
          </div>
          <Reveal className="ccards" stagger>{cases.map((c) => <CaseCard key={c.slug} c={c} />)}</Reveal>
        </div>
      </section>

      <section className="section tight">
        <div className="container narrow">
          <div className="sec-head">
            <span className="eyebrow">Questions</span>
            <h2>Straight answers.</h2>
          </div>
          <Faq items={s.faqs} />
        </div>
      </section>

      <CtaBand />
    </InnerShell>
  );
}
