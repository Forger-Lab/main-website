import { CASES, caseBySlug, type Logo, type Market } from "@/lib/cases";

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
    tone: "#ECE2FA",
    toneInk: "#1A1328",
    bubbleInk: "#1A1328",
    bubbleBg: "#ECE2FA",
    bubbleBorder: "rgba(94, 63, 209, 0.18)",
  },
  leads: {
    id: "leads",
    navLabel: "Get Found",
    pillLabel: "Get Found",
    tone: "#C92EAE",
    toneInk: "#FFFFFF",
    bubbleInk: "#FFFFFF",
    bubbleBg: "#C92EAE",
    bubbleBorder: "rgba(20, 11, 30, 0.08)",
  },
  automate: {
    id: "automate",
    navLabel: "Deliver Faster",
    pillLabel: "Deliver Faster",
    tone: "#5E3FD1",
    toneInk: "#F7F3EE",
    bubbleInk: "#FFFFFF",
    bubbleBg: "#5E3FD1",
    bubbleBorder: "rgba(20, 11, 30, 0.08)",
  },
  clients: {
    id: "clients",
    navLabel: "Who We Work For",
    pillLabel: "Who We Work For",
    tone: "#EAE3DC",
    toneInk: "#1A1328",
    bubbleInk: "#1A1328",
    bubbleBg: "#EAE3DC",
    bubbleBorder: "rgba(26, 19, 40, 0.12)",
  },
  start: {
    id: "start",
    navLabel: "Get Your Free Audit",
    pillLabel: "Get Free Audit",
    tone: "#140B1E",
    toneInk: "#F7F3EE",
    bubbleInk: "#F7F3EE",
    bubbleBg: "#140B1E",
    bubbleBorder: "#140B1E",
  },
};

export const ATTRACT_PAPERS = [
  {
    tag: "UK & Ireland · SEO",
    stat: "0 → 5–6",
    unit: "high-ticket leads / mo",
    client: "Vigilant Security",
    detail: "In 4 months via multi-region SEO",
    accent: "#5E3FD1",
  },
  {
    tag: "Pakistan · Paid Social",
    stat: "~500",
    unit: "leads at $0.36 each",
    client: "Allied College (ACET)",
    detail: "Under $200 ad spend, zero website",
    accent: "#C92EAE",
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
      "Rank on Google and get recommended by AI assistants when buyers are actively searching — bringing in steady organic enquiries without paying for every click.",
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
      "Targeted Meta, Google, and paid social campaigns built around real economics — generating qualified leads and direct sales without wasted ad spend.",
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
      "Consistent branded profiles and organic content across Instagram, Facebook, TikTok, and LinkedIn — warming audiences so customers already recognize and trust you before they enquire.",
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
  { id: 1, parent: null, label: "Internal Ops", color: "#5E3FD1", size: 16 },
  { id: 2, parent: 1, label: "GDPR Intake (~20/day)", color: "#C92EAE", size: 16 },
  { id: 3, parent: 1, label: "AI Class Audits (100%)", color: "#1A1328", size: 16 },
  { id: 4, parent: 1, label: "Role Dashboards", color: "#7E5CE0", size: 16 },
];

export type PhysicsClientCard = {
  id: string;
  slug?: string;
  name: string;
  market?: Market;
  badge: string;
  stat: string;
  summary: string;
  logo?: Logo;
  x: string;
  y: number;
  floorY: number;
  angle: number;
  spin: number;
};

const vigilant = caseBySlug("vigilant-security")!;
const noon = caseBySlug("noon-academy")!;
const architech = caseBySlug("architech-institute")!;
const allied = caseBySlug("allied-college")!;
const disegno = caseBySlug("disegno")!;
const bukhari = caseBySlug("bukhari-foods")!;

export const CLIENT_PHYSICS_CARDS: PhysicsClientCard[] = [
  {
    id: vigilant.slug,
    slug: vigilant.slug,
    name: vigilant.name,
    market: vigilant.market,
    badge: `${vigilant.market} · ${vigilant.sector}`,
    stat: "5–6 high-ticket leads/mo + ~20 apps/day",
    summary: "Multi-region SEO, CRM lead pipeline, and GDPR-safe automated recruitment intake.",
    logo: vigilant.logo,
    x: "12.5%",
    y: -150,
    floorY: 0.43,
    angle: -3,
    spin: -0.002,
  },
  {
    id: noon.slug,
    slug: noon.slug,
    name: noon.name,
    market: noon.market,
    badge: `${noon.market} · ${noon.sector}`,
    stat: "100% of ~2,000 class hours audited",
    summary: "Multimodal speech + visual AI auditing pipeline linked to quiz outcomes and dashboards.",
    logo: noon.logo,
    x: "37.5%",
    y: -240,
    floorY: 0.46,
    angle: 2.5,
    spin: 0.0018,
  },
  {
    id: architech.slug,
    slug: architech.slug,
    name: architech.name,
    market: architech.market,
    badge: `${architech.market} · Vocational Ed`,
    stat: "$9K+ online tuition in 6 months",
    summary: "Built website with online registration, Meta ads, and automated CRM nurture from zero.",
    logo: architech.logo,
    x: "62.5%",
    y: -180,
    floorY: 0.44,
    angle: -2.2,
    spin: -0.0015,
  },
  {
    id: allied.slug,
    slug: allied.slug,
    name: allied.name,
    market: allied.market,
    badge: `${allied.market} · Higher Ed`,
    stat: "$0.36 per lead · ~500 leads on <$200",
    summary: "Social channels, lean paid ads, and instant CRM email follow-up with zero website.",
    logo: allied.logo,
    x: "87.5%",
    y: -290,
    floorY: 0.47,
    angle: 3,
    spin: 0.002,
  },
  {
    id: disegno.slug,
    slug: disegno.slug,
    name: disegno.name,
    market: disegno.market,
    badge: `${disegno.market} · D2C Footwear`,
    stat: "$1.4K+ direct sales in 90 days",
    summary: "Performance paid social campaigns and conversion optimisation for handcrafted leather goods.",
    logo: disegno.logo,
    x: "12.5%",
    y: -60,
    floorY: 0.85,
    angle: 2.8,
    spin: 0.002,
  },
  {
    id: bukhari.slug,
    slug: bukhari.slug,
    name: bukhari.name,
    market: bukhari.market,
    badge: `${bukhari.market} · In Progress`,
    stat: "UAE storefront + social live",
    summary: "Cross-channel D2C storefront and branded social profiles warming ahead of paid launch.",
    logo: bukhari.logo,
    x: "37.5%",
    y: -120,
    floorY: 0.88,
    angle: -2.5,
    spin: -0.0018,
  },
  {
    id: "markets",
    name: "Four Active Markets",
    badge: "Global Reach",
    stat: "UK & Ireland · KSA · UAE · Pakistan",
    summary: "Multi-region SEO, D2C e-commerce, B2B lead pipelines, and custom AI systems.",
    x: "62.5%",
    y: -85,
    floorY: 0.86,
    angle: 2.2,
    spin: 0.0016,
  },
  {
    id: "fit",
    name: "Established Growing Teams",
    badge: "Ideal Fit",
    stat: "Small team, zero middlemen",
    summary: "For owners who deliver great work and want steady inbound growth without learning AI.",
    x: "87.5%",
    y: -155,
    floorY: 0.89,
    angle: -3,
    spin: -0.002,
  },
];

export const CLIENT_LOGO_ITEMS = CASES.map((c) => ({
  slug: c.slug,
  name: c.name,
  market: c.market,
  logo: c.logo,
}));
