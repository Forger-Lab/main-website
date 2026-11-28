import { CASES, type Case } from "./cases";
import { FAQS, SERVICES, type Service } from "./services";
import { AUDIT_EMAIL, CONTACT_PHONE_TEL, LINKEDIN, SITE_DESCRIPTION, SITE_LOGO_PATH, SITE_NAME, SITE_URL } from "./site";

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const LOGO_ID = `${SITE_URL}/#logo`;

const AREA_SERVED = [
  { "@type": "Country", name: "United Kingdom" },
  { "@type": "Country", name: "Ireland" },
  { "@type": "Country", name: "Saudi Arabia" },
  { "@type": "Country", name: "United Arab Emirates" },
  { "@type": "Country", name: "Pakistan" },
];

function absUrl(path: string): string {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}/${path.replace(/^\/+|\/+$/g, "")}`;
}

export function breadcrumbList(path: string, crumbs: { name: string; path: string }[]) {
  const pageUrl = absUrl(path);
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: crumbs.map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: c.name,
      item: absUrl(c.path),
    })),
  };
}

export function organizationGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        email: AUDIT_EMAIL,
        logo: {
          "@type": "ImageObject",
          "@id": LOGO_ID,
          url: `${SITE_URL}${SITE_LOGO_PATH}`,
          width: 900,
          height: 366,
          caption: SITE_NAME,
        },
        sameAs: [LINKEDIN],
        areaServed: AREA_SERVED,
        knowsAbout: [
          "Web Development",
          "Search Engine Optimization",
          "Paid Social Media Advertising",
          "CRM Automation",
          "AI Workflow Automation",
          "Business Intelligence",
        ],
        contactPoint: {
          "@type": "ContactPoint",
          email: AUDIT_EMAIL,
          telephone: CONTACT_PHONE_TEL,
          contactType: "sales",
          availableLanguage: ["English"],
        },
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        publisher: { "@id": ORG_ID },
      },
    ],
  };
}

export function homePageSchema() {
  const url = absUrl("/");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url,
        name: "SolvoLab | Reliable Systems for Business Growth",
        description:
          "SolvoLab helps businesses scale faster with conversion-focused websites, SEO, paid social, CRM capture, and practical AI workflow automation.",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORG_ID },
        primaryImageOfPage: { "@id": LOGO_ID },
        inLanguage: "en",
      },
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#service`,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        email: AUDIT_EMAIL,
        image: `${SITE_URL}${SITE_LOGO_PATH}`,
        provider: { "@id": ORG_ID },
        areaServed: AREA_SERVED,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "SolvoLab Growth Systems",
          itemListElement: SERVICES.map((s) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: s.name,
              description: s.short,
              url: absUrl(`/services/${s.slug}`),
            },
          })),
        },
      },
    ],
  };
}

export function servicesIndexSchema() {
  const url = absUrl("/services");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: "Services | SolvoLab",
        description: "Web development, SEO, social media, and AI & automation structured around business outcomes.",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORG_ID },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#list` },
        inLanguage: "en",
      },
      breadcrumbList("/services", [
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
      ]),
      {
        "@type": "ItemList",
        "@id": `${url}#list`,
        name: "SolvoLab Services",
        itemListElement: SERVICES.map((s, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: s.name,
          url: absUrl(`/services/${s.slug}`),
        })),
      },
    ],
  };
}

export function serviceDetailSchema(s: Service) {
  const path = `/services/${s.slug}`;
  const url = absUrl(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${s.name} | SolvoLab`,
        description: s.lede,
        isPartOf: { "@id": WEBSITE_ID },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#service` },
        inLanguage: "en",
      },
      breadcrumbList(path, [
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: s.name, path },
      ]),
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: `${s.name} — SolvoLab`,
        serviceType: s.name,
        url,
        description: s.lede,
        provider: { "@id": ORG_ID },
        areaServed: AREA_SERVED,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `${s.name} capabilities`,
          itemListElement: s.gives.map((g) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: g.t,
              description: g.d,
            },
          })),
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: s.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.a,
          },
        })),
      },
    ],
  };
}

export function workIndexSchema() {
  const url = absUrl("/work");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: "Case Studies | SolvoLab",
        description: "Six engagements across four markets: how SolvoLab turned growth constraints into measurable outcomes.",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORG_ID },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#list` },
        inLanguage: "en",
      },
      breadcrumbList("/work", [
        { name: "Home", path: "/" },
        { name: "Case Studies", path: "/work" },
      ]),
      {
        "@type": "ItemList",
        "@id": `${url}#list`,
        name: "SolvoLab Case Studies",
        itemListElement: CASES.map((c, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: `${c.name} — ${c.title}`,
          url: absUrl(`/work/${c.slug}`),
        })),
      },
    ],
  };
}

export function caseStudySchema(c: Case) {
  const path = `/work/${c.slug}`;
  const url = absUrl(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${c.name} Case Study | SolvoLab`,
        description: c.summary,
        isPartOf: { "@id": WEBSITE_ID },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#article` },
        inLanguage: "en",
      },
      breadcrumbList(path, [
        { name: "Home", path: "/" },
        { name: "Case Studies", path: "/work" },
        { name: c.name, path },
      ]),
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: `${c.name}: ${c.title}`,
        description: c.summary,
        articleSection: "Case Study",
        keywords: c.tags.join(", "),
        about: {
          "@type": "Thing",
          name: c.sector,
        },
        author: { "@id": ORG_ID },
        publisher: { "@id": ORG_ID },
        mainEntityOfPage: { "@id": `${url}#webpage` },
        image: `${url}/opengraph-image`,
        inLanguage: "en",
      },
    ],
  };
}

export function processSchema() {
  const url = absUrl("/process");
  const steps = [
    { name: "Diagnose", text: "Identify the actual bottleneck in acquisition, follow-up, or internal operations before proposing tools." },
    { name: "Prioritize", text: "Rank the changes that unlock commercial movement fastest rather than boiling the ocean." },
    { name: "Build", text: "Design and ship the website, search architecture, CRM, or workflow required to remove the friction." },
    { name: "Connect", text: "Link channels, intake, follow-up, and dashboards so information flows without manual retyping." },
    { name: "Improve", text: "Measure real business outcomes in plain English and refine as your company scales." },
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: "How We Work | SolvoLab",
        description: "Diagnose before you build: SolvoLab's five-step method from constraint discovery to continuous improvement.",
        isPartOf: { "@id": WEBSITE_ID },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#method` },
        inLanguage: "en",
      },
      breadcrumbList("/process", [
        { name: "Home", path: "/" },
        { name: "How We Work", path: "/process" },
      ]),
      {
        "@type": "HowTo",
        "@id": `${url}#method`,
        name: "The SolvoLab Five-Step Growth Systems Method",
        description: "Diagnose before you build: business problem to appropriate system to continuous improvement.",
        step: steps.map((st, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: st.name,
          text: st.text,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.a,
          },
        })),
      },
    ],
  };
}

export function aboutSchema() {
  const url = absUrl("/about");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${url}#webpage`,
        url,
        name: "About SolvoLab | SolvoLab",
        description: SITE_DESCRIPTION,
        isPartOf: { "@id": WEBSITE_ID },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": ORG_ID },
        inLanguage: "en",
      },
      breadcrumbList("/about", [
        { name: "Home", path: "/" },
        { name: "About", path: "/about" },
      ]),
    ],
  };
}

export function contactSchema() {
  const url = absUrl("/contact");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": `${url}#webpage`,
        url,
        name: "Contact & Free System Audit | SolvoLab",
        description: "Start a conversation with SolvoLab. Share your website and bottleneck to see what could move the needle first.",
        isPartOf: { "@id": WEBSITE_ID },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": ORG_ID },
        inLanguage: "en",
      },
      breadcrumbList("/contact", [
        { name: "Home", path: "/" },
        { name: "Contact", path: "/contact" },
      ]),
    ],
  };
}

export function legalSchema(path: "/privacy" | "/terms", name: string, description: string) {
  const url = absUrl(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${name} | SolvoLab`,
        description,
        isPartOf: { "@id": WEBSITE_ID },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        about: { "@id": ORG_ID },
        inLanguage: "en",
      },
      breadcrumbList(path, [
        { name: "Home", path: "/" },
        { name: name, path },
      ]),
    ],
  };
}
