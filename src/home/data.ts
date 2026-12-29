import { CASES, caseBySlug, type Case } from "@/lib/cases";

export const CHAPTER_IDS = [
  "solvolab",
  "website",
  "leads",
  "automate",
  "clients",
  "start",
] as const;

export type ChapterId = (typeof CHAPTER_IDS)[number];

export type ChapterMeta = {
  id: ChapterId;
  navLabel: string;
  pillLabel: string;
  tone: string;
  toneInk: string;
  bubbleInk: string;
  bubbleBg?: string;
  bubbleBorder?: string;
};

export const CHAPTER_META: Record<ChapterId, ChapterMeta> = {
  solvolab: {
    id: "solvolab",
    navLabel: "Meet SolvoLab",
    pillLabel: "Meet SolvoLab",
    tone: "#140B1E",
    toneInk: "#F7F3EE",
    bubbleInk: "#F7F3EE",
  },
  website: {
    id: "website",
    navLabel: "Websites that standout",
    pillLabel: "Websites that standout",
    tone: "#140B1E", // dark stage, see tokens.css
    toneInk: "#F7F3EE",
    bubbleInk: "#1A1328",
    bubbleBg: "#ECE6E0",
    bubbleBorder: "rgba(26, 19, 40, 0.12)",
  },
  leads: {
    id: "leads",
    navLabel: "Get Found",
    pillLabel: "Get Found",
    tone: "#F7F3EE",
    toneInk: "#1A1328",
    bubbleInk: "#1A1328",
    bubbleBg: "#F7F3EE",
    bubbleBorder: "rgba(26, 19, 40, 0.08)",
  },
  automate: {
    id: "automate",
    navLabel: "Deliver Faster",
    pillLabel: "Deliver Faster",
    tone: "#140B1E",
    toneInk: "#F7F3EE",
    bubbleInk: "#FFFFFF",
    bubbleBg: "#1A1328",
    bubbleBorder: "rgba(26, 19, 40, 0.08)",
  },
  clients: {
    id: "clients",
    navLabel: "Who We Work For",
    pillLabel: "Who We Work For",
    tone: "#ECE6E0",
    toneInk: "#1A1328",
    bubbleInk: "#1A1328",
    bubbleBg: "#ECE6E0",
    bubbleBorder: "rgba(26, 19, 40, 0.08)",
  },
  start: {
    id: "start",
    navLabel: "Get Your Free Audit",
    pillLabel: "Get Free Audit",
    tone: "#140B1E",
    toneInk: "#F7F3EE",
    bubbleInk: "#F7F3EE",
    bubbleBg: "#1A1328",
    bubbleBorder: "#1A1328",
  },
};

export const ATTRACT_PAPERS = [
  {
    tag: "UK & Ireland · SEO",
    stat: "0 → 5–6",
    unit: "high-ticket leads / mo",
    client: "Vigilant Security",
    detail: "In 4 months via multi-region SEO",
    accent: "#1A1328",
  },
  {
    tag: "Pakistan · Paid Social",
    stat: "~500",
    unit: "leads at $0.36 each",
    client: "Allied College (ACET)",
    detail: "Under $200 ad spend, zero website",
    accent: "#D8C4FC",
  },
  {
    tag: "Pakistan · Launch",
    stat: "~500",
    unit: "qualified leads in 3 mo",
    client: "ArchiTech Institute",
    detail: "From zero digital presence to $9K+ tuition",
    accent: "#1A1328",
  },
];

export type LeadCardSpec = {
  id: string;
  stage: string;
  title: string;
  description: string;
  metric: string;
  metricLabel: string;
  client: string;
  variant: "seo" | "marketing" | "social";
};

export const LEAD_CARDS: LeadCardSpec[] = [
  {
    id: "seo",
    stage: "01 · Organic Search & AI",
    title: "Be visible in search and AI engines",
    description:
      "Rank on Google and AI search for steady organic leads.",
    metric: "5–6 / mo",
    metricLabel: "High-ticket organic leads",
    client: "Vigilant Security",
    variant: "seo",
  },
  {
    id: "marketing",
    stage: "02 · Digital Marketing",
    title: "Reach ready buyers with digital marketing",
    description:
      "Targeted Meta and Google ads built for qualified leads and sales.",
    metric: "~500 leads",
    metricLabel: "$0.36/lead on <$200 spend",
    client: "Allied College (ACET)",
    variant: "marketing",
  },
  {
    id: "social",
    stage: "03 · Organic Social Media",
    title: "Build brand trust with organic social media",
    description:
      "Consistent organic social content that builds trust before buyers enquire.",
    metric: "4 brands",
    metricLabel: "Social channels built from zero",
    client: "UAE & Pakistan",
    variant: "social",
  },
];

export type WorkflowNodeData = {
  id: number;
  parent: number | null;
  label: string;
  color: string;
  size: number;
  fx?: number;
  fy?: number;
};

export const INITIAL_WORKFLOW_NODES: WorkflowNodeData[] = [
  { id: 1, parent: null, label: "Internal Ops", color: "#1A1328", size: 16 },
  { id: 2, parent: 1, label: "GDPR Intake (~20/day)", color: "#D8C4FC", size: 16 },
  { id: 3, parent: 1, label: "AI Class Audits (100%)", color: "#1A1328", size: 16 },
  { id: 4, parent: 1, label: "Role Dashboards", color: "#8A8096", size: 16 },
];

/** "Who we work for", in the order the cards are dealt. Facts come from the case studies. */
export const CLIENT_CARDS: Case[] = [
  "vigilant-security",
  "noon-academy",
  "architech-institute",
  "allied-college",
  "disegno",
  "bukhari-foods",
].map((slug) => caseBySlug(slug)!);

export const CLIENT_LOGO_ITEMS = CASES.map((c) => ({
  slug: c.slug,
  name: c.name,
  market: c.market,
  logo: c.logo,
}));
