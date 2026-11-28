import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { workIndexSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";
import InnerShell from "@/components/InnerShell";
import PageHero from "@/components/PageHero";
import Metrics from "@/components/Metrics";
import WorkGrid from "@/components/WorkGrid";
import CtaBand from "@/components/CtaBand";

export const metadata: Metadata = buildMetadata({
  title: "Case Studies",
  description: "Six engagements across four markets: how SolvoLab turned growth constraints into measurable commercial outcomes.",
  path: "/work",
});

export default function Work() {
  return (
    <InnerShell>
      <JsonLd data={workIndexSchema()} />
      <PageHero
        variant="dark"
        eyebrow="Client work"
        title={<>Real constraints. Measurable <span className="hero-accent">outcomes</span>.</>}
        lede="Six engagements across the UK & Ireland, Saudi Arabia, the UAE, and Pakistan. Every engagement started with a specific bottleneck."
      />
      <Metrics />
      <section className="section tight">
        <div className="container">
          <h2 className="sr-only">Client engagements</h2>
          <WorkGrid />
        </div>
      </section>
      <CtaBand />
    </InnerShell>
  );
}
