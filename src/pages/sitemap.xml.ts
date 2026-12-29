import type { APIRoute } from "astro";
import { CASES } from "@/lib/cases";
import { SERVICES } from "@/lib/services";
import { SITE_LAST_MODIFIED, SITE_URL } from "@/lib/site";

const ROUTES: [path: string, changefreq: string, priority: number][] = [
  ["/", "weekly", 1],
  ["/services", "weekly", 0.9],
  ["/work", "weekly", 0.9],
  ["/process", "monthly", 0.8],
  ["/about", "monthly", 0.8],
  ["/contact", "monthly", 0.75],
  ["/privacy", "yearly", 0.3],
  ["/terms", "yearly", 0.3],
  ...SERVICES.map((s): [string, string, number] => [`/services/${s.slug}`, "weekly", 0.85]),
  ...CASES.map((c): [string, string, number] => [`/work/${c.slug}`, "monthly", 0.8]),
];

export const GET: APIRoute = () => {
  const urls = ROUTES.map(
    ([path, changefreq, priority]) =>
      `<url>\n<loc>${SITE_URL}${path}</loc>\n<lastmod>${SITE_LAST_MODIFIED}</lastmod>\n<changefreq>${changefreq}</changefreq>\n<priority>${priority}</priority>\n</url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
