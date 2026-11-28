// Service capabilities: Web Development, SEO, Social Media, AI & Automation. Every claim maps to real client work.
export type Service = {
  slug: string;
  name: string;
  short: string;
  eyebrow: string;
  title: string;
  lede: string;
  gives: { t: string; d: string }[];
  steps: { t: string; d: string }[];
  cases: string[];
  faqs: { q: string; a: string }[];
};

export const SERVICES: Service[] = [
  {
    slug: "web-development",
    name: "Web Development",
    short: "Fast, conversion-focused websites and e-commerce storefronts wired directly into your CRM and acquisition channels.",
    eyebrow: "Websites",
    title: "A website engineered to convert, not just sit online.",
    lede: "Your website speaks before you do. We design and build fast, crawlable websites, online registration flows, and e-commerce storefronts wired directly into your CRM and acquisition channels.",
    gives: [
      { t: "Conversion-focused architecture", d: "Clear structure, fast load times, and persuasive user journeys built to turn visitors into enquiries." },
      { t: "Online registration & e-commerce", d: "Course sign-ups, storefronts, and checkout flows built directly into how your customers buy." },
      { t: "Core Web Vitals & SEO foundations", d: "Clean semantic HTML, structured metadata, and technical speed ready for Google and AI search." },
      { t: "Direct CRM & analytics wiring", d: "Every form, booking, and enquiry routes automatically into your CRM with end-to-end tracking." },
    ],
    steps: [
      { t: "Diagnose", d: "Audit where visitors drop off, what slows your current site down, and what your commercial pipeline needs." },
      { t: "Design & build", d: "Ship a fast, bespoke site or storefront with registration, checkout, and CRM capture wired in from day one." },
      { t: "Launch & optimise", d: "Connect search, paid traffic, and analytics so conversions and lead quality improve continuously." },
    ],
    cases: ["architech-institute", "bukhari-foods"],
    faqs: [
      { q: "Can you redesign our existing site without losing SEO rankings?", a: "Yes. We map existing URLs, preserve metadata and structured data, configure permanent redirects where paths change, and protect organic visibility during launch." },
      { q: "Do we own our website and code once it launches?", a: "Yes. Upon completion and payment, your business owns the website, domain, content, and customer data outright with zero vendor lock-in." },
      { q: "Can the site integrate with our CRM and paid campaigns?", a: "Every site is built as the front of your growth system — connecting directly to CRM lead capture, automated email follow-up, and conversion tracking." },
    ],
  },
  {
    slug: "seo",
    name: "SEO",
    short: "Steady organic enquiries from buyers already searching for what you sell, across every market you serve.",
    eyebrow: "Search",
    title: "Be the name buyers find first on Google and AI search.",
    lede: "Remove the visibility constraint. We structure your site, authority, and regional presence so qualified buyers find you organically without paying for every click.",
    gives: [
      { t: "Google Business Profile", d: "Structured and optimised so you appear consistently in local and map results." },
      { t: "Technical & on-page architecture", d: "Fast, crawlable pages that communicate clearly to both search engines and buyers." },
      { t: "Authority building", d: "Off-page credibility work that earns the trust search rankings reward." },
      { t: "Multi-region reach", d: "One coherent strategy across multiple countries, domains, and markets." },
    ],
    steps: [
      { t: "Diagnose", d: "We identify the technical, content, and authority constraints holding back your visibility." },
      { t: "Build & connect", d: "Site fixes, regional structure, and search profiles go live and connect to your CRM." },
      { t: "Improve", d: "Rankings, inbound enquiries, and next priorities reported in plain English." },
    ],
    cases: ["vigilant-security"],
    faqs: [
      { q: "How long until organic enquiries start coming in?", a: "Search compounds over time. We set realistic milestones during diagnosis and report progress monthly against real enquiries, not vanity impressions." },
      { q: "Do you work across multiple regions?", a: "Yes. We have delivered multi-region SEO across the UK and Ireland, and operate across Pakistan, Saudi Arabia, and the UAE." },
    ],
  },
  {
    slug: "social-media",
    name: "Social Media",
    short: "Credible channels and disciplined paid acquisition wired directly into your CRM follow-up.",
    eyebrow: "Demand",
    title: "Turn attention into qualified pipeline.",
    lede: "Consistent brand channels and targeted campaigns built around unit economics — bringing in real enquiries rather than empty impressions, and routing every lead straight to follow-up.",
    gives: [
      { t: "Channel setup & brand consistency", d: "Official, cohesive profiles that signal an established business from day one." },
      { t: "Lead-generation campaigns", d: "Paid Meta and social campaigns aimed at buyers with genuine commercial intent." },
      { t: "Continuous optimisation", d: "Creative, landing pages, and audiences refined against cost per qualified lead." },
      { t: "Direct CRM capture", d: "Every enquiry enters your CRM automatically for instant qualification and response." },
    ],
    steps: [
      { t: "Diagnose & structure", d: "Establish tracking, channels, and clear target acquisition economics." },
      { t: "Launch & measure", d: "Test creative and audiences, keep what converts, and cut wasted spend." },
      { t: "Scale", d: "Put budget behind proven winners with transparent cost-per-lead reporting." },
    ],
    cases: ["allied-college", "disegno", "bukhari-foods"],
    faqs: [
      { q: "Do we need a full website before running acquisition?", a: "Not always. For Allied College we generated about 500 leads with no website at all by connecting social ads directly to a CRM follow-up flow." },
      { q: "How do you measure campaign success?", a: "Cost per qualified lead, conversion rate, and direct revenue — tracked from click through to CRM outcome." },
    ],
  },
  {
    slug: "ai-automation",
    name: "AI & Automation",
    short: "Practical workflows for intake, follow-up, and reporting — with humans in control where judgement matters.",
    eyebrow: "Operations",
    title: "Useful systems that remove repetitive work.",
    lede: "AI is a capability, not the headline. We automate enquiry follow-up, application intake, and operational reporting so your team focuses on work that requires human judgement.",
    gives: [
      { t: "CRM & instant follow-up", d: "Every enquiry logged, routed, and answered quickly so leads never go cold." },
      { t: "Automated intake & routing", d: "Applications and forms validated, filed securely, and routed without manual retyping." },
      { t: "AI analysis & role dashboards", d: "Recordings, documents, and operational data turned into clear, actionable oversight." },
      { t: "Human in the loop", d: "Approvals and automatic escalations built in so your leaders stay in charge." },
    ],
    steps: [
      { t: "Diagnose", d: "Map the repetitive workflows and dropped handoffs costing your team hours." },
      { t: "Pilot", d: "Automate and prove one high-leverage workflow before expanding scope." },
      { t: "Connect & expand", d: "Link reporting and adjacent operations once the first system earns its keep." },
    ],
    cases: ["noon-academy", "vigilant-security", "architech-institute"],
    faqs: [
      { q: "Can we start with a single workflow?", a: "Yes, and we recommend it. Prove measurable impact on one operational bottleneck first, then expand." },
      { q: "Is our business data used to train public AI models?", a: "No. Your proprietary records, recordings, and client data are never used to train public models." },
    ],
  },
];

export const serviceBySlug = (s: string) => SERVICES.find((x) => x.slug === s);

export const FAQS = [
  { q: "Who is SolvoLab built for?", a: "Ambitious SMEs and growing companies — from 10-person teams to 500-person organisations — that already deliver strong work and need connected systems to scale without operational chaos." },
  { q: "What happens when we start a conversation?", a: "We look at your website, acquisition channels, lead handling, and operational bottlenecks, then send back a clear prioritised view of what is holding growth back and what to fix first. No pitch deck, no obligation." },
  { q: "Can we start with one system or workflow?", a: "Yes. Most clients start with a single constraint — search, paid acquisition, CRM capture, or one operational workflow — prove the outcome, and then connect the rest." },
  { q: "Are you an agency or a software house?", a: "Neither. We are a business growth and scaling consultancy powered by technology, AI, and execution — meaning business thinking comes before any tool selection." },
  { q: "Do your systems replace our team?", a: "No. We remove repetitive manual work and fragmented reporting while keeping approvals, escalations, and customer relationships in your team's hands." },
];
