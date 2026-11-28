import PageHero from "@/components/PageHero";
import Button from "@/components/Button";
import InnerShell from "@/components/InnerShell";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Page Not Found",
  description: "The page you requested could not be found on SolvoLab.",
  path: "/404",
  noIndex: true,
});

export default function NotFound() {
  return (
    <InnerShell>
      <PageHero
        variant="dark"
        eyebrow="404"
        title={<>Page not <span className="hero-accent">found</span>.</>}
        lede="The page you requested may have moved or no longer exists. Explore our core growth systems, client case studies, or start a conversation directly."
      >
        <Button href="/">Back to home</Button>
        <Button href="/services" ghost>Explore services</Button>
        <Button href="/work" ghost>Case studies</Button>
      </PageHero>
    </InnerShell>
  );
}
