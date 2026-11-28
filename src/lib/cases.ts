// Source of truth for case studies. Facts come from the client brief; PKR converted to USD at ~276.5 and
// rounded conservatively. Only real figures are plotted; no invented data points.

export type Market = "Saudi Arabia" | "UAE" | "UK & Ireland" | "Pakistan";

export type Visual =
  | { kind: "dots"; chip: string; dots: number; counter: { to: number; suffix?: string; label: string }; foot: { b: string; s: string }[]; flow: string[] }
  | { kind: "curve"; chip: string; region: string; tone: "teal" | "ink"; start: string; mid?: string; end: string; flow: string[] }
  | { kind: "status"; chip: string; region: string; steps: { label: string; state: "done" | "now" | "next" }[]; flow: string[] };

export type Logo = { src?: string; h: number; text?: { main: string; sub?: string; serif?: boolean }; alt: string };

export type Case = {
  slug: string;
  name: string;
  logo: Logo;
  market: Market;
  sector: string;
  tags: string[];
  stage: string;
  title: string;
  summary: string;
  stat: { value: string; label: string };
  problem: string;
  built: { t: string; d: string }[];
  result: string;
  status?: "In Progress";
  sister?: string;
  visual: Visual;
};

const RAW: Case[] = [
  {
    slug: "allied-college",
    name: "Allied College (ACET)",
    logo: { src: "/clients/allied.png", h: 66, alt: "Allied College (ACET)" },
    market: "Pakistan",
    sector: "Higher Education",
    tags: ["Social Media", "Paid Ads", "CRM Automation"],
    stage: "Attract",
    title: "Five hundred leads for under $200",
    summary: "No website, no problem. Branded social channels, lean ads, and instant CRM follow-up filled the pipeline from zero.",
    stat: { value: "$0.36", label: "Per lead" },
    problem:
      "A college with no digital traction, and no wish to spend months and budget building a full website before seeing a single enquiry.",
    built: [
      { t: "Social channels from scratch", d: "Official, branded profiles set up and ready to earn applicant trust." },
      { t: "Lean lead-generation ads", d: "High-efficiency paid campaigns aimed at likely applicants." },
      { t: "Ad-to-CRM capture", d: "Every lead lands directly in the CRM the moment it is submitted." },
      { t: "Instant email follow-up", d: "Automated emails qualify and nurture applicants straight away." },
    ],
    result: "About 500 leads from zero, on roughly $180 of direct ad spend: around $0.36 per lead.",
    visual: {
      kind: "dots", chip: "Every dot is a lead", dots: 500,
      counter: { to: 500, label: "Leads" },
      foot: [{ b: "$0.36", s: "Per lead" }, { b: "<$200", s: "Total ad spend" }],
      flow: ["Social ad", "Lead form", "CRM", "Email follow-up"],
    },
  },
  {
    slug: "vigilant-security",
    name: "Vigilant Security Services",
    logo: { src: "/clients/vigilant.png", h: 46, alt: "Vigilant Security Services" },
    market: "UK & Ireland",
    sector: "Security Services",
    tags: ["SEO", "CRM", "GDPR Automation"],
    stage: "Attract",
    title: "From zero inbound to steady high-ticket leads",
    summary: "Multi-region SEO and a CRM pipeline turned a silent website into a commercial lead source, with hiring automated too.",
    stat: { value: "5–6", label: "High-ticket leads a month" },
    problem:
      "No organic leads from search across the UK and Ireland, plus around 20 guard applications a day landing in HR's inbox: slow, and a data-protection risk.",
    built: [
      { t: "360° multi-region SEO", d: "Google Business Profile, technical and on-page SEO, and authority building across regional domains." },
      { t: "CRM lead pipeline", d: "Web enquiries flow into the CRM with stage tracking and immediate alerts to the sales team." },
      { t: "GDPR-safe recruitment intake", d: "Applications are stripped from raw inboxes, converted into compliant records, and routed by location." },
      { t: "Zero office visits", d: "Onboarding no longer needs applicants to turn up in person." },
    ],
    result:
      "From zero to 5–6 high-ticket commercial leads a month within four months, while roughly 600 applications a month run through a compliant, hands-free pipeline.",
    visual: {
      kind: "curve", chip: "Inbound leads / month", region: "UK & Ireland", tone: "teal",
      start: "Month 0 · 0 leads", end: "Month 4 · 5–6 high-ticket leads",
      flow: ["~20 applications / day", "Filed securely", "Routed by location"],
    },
  },
  {
    slug: "architech-institute",
    name: "ArchiTech Institute",
    logo: { src: "/clients/architech.png", h: 72, alt: "ArchiTech Institute" },
    market: "Pakistan",
    sector: "Technical & Vocational Education",
    tags: ["Website", "Paid Ads", "CRM + Email"],
    stage: "Convert",
    title: "From no online presence to a full enrolment engine",
    summary: "A new website, Meta campaigns, and automated nurture took an institute from invisible to enrolling students online.",
    stat: { value: "$9K+", label: "Online tuition in 6 months" },
    problem: "A vocational institute starting from nothing: no website, no online registration, and no digital audience.",
    built: [
      { t: "Website with online registration", d: "A primary site with course sign-up built directly into the student journey." },
      { t: "Branded social + Meta campaigns", d: "Channels established and targeted acquisition campaigns launched." },
      { t: "CRM capture", d: "Lead capture wired directly into the CRM." },
      { t: "Automated nurture", d: "Email sequences and instant follow-up so admissions enquiries never drop off." },
    ],
    result: "About 500 qualified leads in the first three months, and over $9K in online-only tuition within six, from a standing start.",
    visual: {
      kind: "curve", chip: "From zero, in six months", region: "Pakistan", tone: "ink",
      start: "Launch", mid: "Month 3 · ~500 qualified leads", end: "Month 6 · $9K+ online tuition",
      flow: ["Website + registration", "Meta ads", "CRM + email nurture"],
    },
  },
  {
    slug: "noon-academy",
    name: "Noon Academy",
    logo: { src: "/clients/noon.png", h: 40, alt: "Noon Academy" },
    market: "Saudi Arabia",
    sector: "EdTech",
    tags: ["Business Intelligence", "Analytics Automation", "AI Pipelines"],
    stage: "Understand",
    title: "Every class hour reviewed, not just a sample",
    summary: "An AI auditing pipeline now reviews roughly 2,000 hours of recorded classes, with dashboards that coach teachers.",
    stat: { value: "100%", label: "Of ~2,000 class hours audited" },
    problem:
      "Academic teams reviewed recorded classes by hand: slow, resource-heavy, and able to sample only a small slice of all sessions.",
    built: [
      { t: "Multimodal auditing pipeline", d: "Speech-to-text combined with on-screen visual analysis to evaluate lesson delivery." },
      { t: "Outcome-linked analysis", d: "Concept explanations connected to student quiz results to measure teaching objectively." },
      { t: "Role-based dashboards", d: "Teachers see their own coaching view; admins see organisation-wide oversight." },
      { t: "Automatic escalation", d: "High-issue classes are flagged to managers without anyone needing to check manually." },
    ],
    result: "Quality assurance went from manual spot-checks to full coverage of ~2,000 class hours, turning passive recordings into actionable coaching.",
    visual: {
      kind: "dots", chip: "Each dot ≈ 20 class hours", dots: 100,
      counter: { to: 100, suffix: "%", label: "Reviewed" },
      foot: [{ b: "~2,000", s: "Class hours" }, { b: "100%", s: "Coverage" }],
      flow: ["Recording", "Transcribe + analyse", "Dashboard", "Escalate"],
    },
  },
  {
    slug: "disegno",
    name: "Disegno",
    logo: { src: "/clients/disegno.png", h: 44, alt: "Disegno" },
    market: "Pakistan",
    sector: "D2C Fashion & Footwear",
    tags: ["Paid Social", "E-Commerce Growth"],
    stage: "Attract",
    title: "Paid social that turned into direct sales",
    summary: "Performance social campaigns brought handcrafted footwear and leather goods their first consistent online customers.",
    stat: { value: "$1.4K+", label: "Direct sales in 90 days" },
    problem: "A maker of handcrafted footwear and premium leather goods needing consistent online customers and faster direct sales.",
    built: [
      { t: "Performance social campaigns", d: "Ads aimed squarely at buyers of handcrafted footwear and leather goods." },
      { t: "Continuous optimisation", d: "Creative, landing experience, and audiences refined for conversion." },
    ],
    result: "About $1,400 in direct e-commerce revenue within the first three months.",
    visual: {
      kind: "curve", chip: "Direct online sales", region: "Pakistan", tone: "teal",
      start: "Launch", end: "Month 3 · $1.4K+ direct sales",
      flow: ["Paid social", "Landing page", "Checkout", "Optimise"],
    },
  },
  {
    slug: "bukhari-foods",
    name: "Bukhari Foods",
    logo: { src: "/clients/bukhari.png", h: 66, alt: "Bukhari Foods" },
    market: "UAE",
    sector: "Packaged & Healthy Food",
    tags: ["E-Commerce Website", "Social Setup", "Go-To-Market"],
    stage: "Convert",
    title: "A UAE storefront, built and ready to launch",
    summary: "A consumer-food store and branded social channels are live, with accounts warming ahead of the paid launch.",
    stat: { value: "Live", label: "Storefront + social, pre-launch" },
    problem: "An established regional food brand expanding its direct-to-consumer storefront and social presence across the UAE.",
    built: [
      { t: "UAE e-commerce website", d: "A storefront structured and optimised for consumer food sales." },
      { t: "Brand social channels", d: "Official profiles configured as one cohesive cross-channel storefront." },
    ],
    result: "The full digital infrastructure is live. Social accounts are warming ahead of paid acquisition and direct e-commerce campaigns.",
    status: "In Progress",
    visual: {
      kind: "status", chip: "Launch progress", region: "United Arab Emirates",
      steps: [
        { label: "Website built", state: "done" },
        { label: "Social channels live", state: "done" },
        { label: "Warming accounts", state: "now" },
        { label: "Paid launch", state: "next" },
      ],
      flow: ["Storefront", "Social", "Warm-up", "Paid launch"],
    },
  },
];

// Visibility priority: markets outside Pakistan lead everywhere.
const PRIORITY = ["vigilant-security", "noon-academy", "bukhari-foods", "architech-institute", "allied-college", "disegno"];
export const CASES: Case[] = [...RAW].sort((a, b) => PRIORITY.indexOf(a.slug) - PRIORITY.indexOf(b.slug));
export const FEATURED = ["vigilant-security", "noon-academy", "architech-institute"];
export const MARKETS: Market[] = ["UK & Ireland", "Saudi Arabia", "UAE", "Pakistan"];
export const caseBySlug = (slug: string) => CASES.find((c) => c.slug === slug);
