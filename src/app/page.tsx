import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { homePageSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import MappyExperience from "./_home/MappyExperience";

export const metadata: Metadata = buildMetadata({
  title: "SolvoLab | Reliable Systems for Business Growth",
  description:
    "SolvoLab helps businesses scale faster by combining conversion-focused websites, SEO, paid social, CRM capture, and automated workflows under one roof.",
  path: "/",
  absoluteTitle: true,
  hasCustomOg: true,
  keywords: [
    "business growth consultancy",
    "web development",
    "SEO",
    "paid social media",
    "CRM automation",
    "AI workflow automation",
    "SolvoLab",
  ],
});

export default function Home() {
  return (
    <>
      <JsonLd data={homePageSchema()} />
      <MappyExperience />
    </>
  );
}
