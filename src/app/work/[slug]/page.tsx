import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CASES, caseBySlug } from "@/lib/cases";
import { buildMetadata } from "@/lib/seo";
import { caseStudySchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";
import InnerShell from "@/components/InnerShell";
import PageHero from "@/components/PageHero";
import ClientLogo from "@/components/ClientLogo";
import CaseVisual from "@/components/CaseVisual";
import Flags from "@/components/Flags";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/CtaBand";

export function generateStaticParams() { return CASES.map((c) => ({ slug: c.slug })); }

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = caseBySlug(slug);
  if (!c) return {};
  return buildMetadata({
    title: `${c.name} Case Study — ${c.stat.value} ${c.stat.label}`,
    description: c.summary,
    path: `/work/${c.slug}`,
    type: "article",
    hasCustomOg: true,
    keywords: [c.name, c.sector, c.market, ...c.tags, "SolvoLab case study"],
  });
}

export default async function CasePage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const c = caseBySlug(slug);
  if (!c) notFound();
  const idx = CASES.findIndex((x) => x.slug === c.slug);
  const next = CASES[(idx + 1) % CASES.length];

  return (
    <InnerShell>
      <JsonLd data={caseStudySchema(c)} />
      <PageHero
        eyebrow={`Case study · ${c.sector}`}
        title={c.title}
        lede={c.summary}
        aside={
          <div className="logo-stage glass card-accent">
            <ClientLogo logo={c.logo} scale={1.35} />
            <div className="logo-stage-meta">
              <Flags market={c.market} size={20} />
              <span>{c.market}</span>
              {c.status && <span className="chip accent">{c.status}</span>}
              {c.sister && <span className="chip soft">{c.sister}</span>}
            </div>
          </div>
        }
      />

      <section className="section tight">
        <div className="container case-top">
          <Reveal><CaseVisual visual={c.visual} market={c.market} /></Reveal>
          <Reveal>
            <aside className="facts glass card-accent">
              <h2>At a glance</h2>
              <dl>
                <div><dt>Client</dt><dd>{c.name}</dd></div>
                <div><dt>Market</dt><dd style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}><Flags market={c.market} size={20} /><span>{c.market}</span></dd></div>
                <div><dt>Sector</dt><dd>{c.sector}</dd></div>
                <div><dt>Capabilities</dt><dd className="tagrow">{c.tags.map((t) => <span className="chip soft" key={t}>{t}</span>)}</dd></div>
              </dl>
              <div className="bigstat"><b>{c.stat.value}</b><span>{c.stat.label}</span></div>
            </aside>
          </Reveal>
        </div>
      </section>

      <section className="section tight">
        <div className="container narrow">
          <Reveal className="story">
            <span className="eyebrow">The constraint</span>
            <p className="story-p">{c.problem}</p>
          </Reveal>
        </div>
      </section>

      <section className="section tight band-warm">
        <div className="container">
          <div className="sec-head">
            <span className="eyebrow">What we built</span>
            <h2>The system, piece by piece.</h2>
          </div>
          <Reveal className="gives" stagger>
            {c.built.map((b, n) => (
              <div className="give glass" key={b.t}>
                <span className="n">0{n + 1}</span>
                <h3>{b.t}</h3>
                <p>{b.d}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <Reveal>
            <div className="panel impact">
              <span className="eyebrow">The outcome</span>
              <div className="impact-stat"><b>{c.stat.value}</b><span>{c.stat.label}</span></div>
              <p>{c.result}</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <Link href={`/work/${next.slug}`} className="nextcase glass">
            <span>Next case study</span>
            <b>{next.name}</b>
            <i aria-hidden="true">→</i>
          </Link>
        </div>
      </section>

      <CtaBand />
    </InnerShell>
  );
}
