# SolvoLab website

[Astro](https://astro.build) site for solvolab.com, deployed on Vercel. Every page is prerendered; only `/api/contact` runs on demand.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # writes .vercel/output
npm run check    # types
npm run lint
```

Copy `.env.example` to `.env` to use the forms locally.

## Layout

| Path | What |
|---|---|
| `src/pages/` | Routes, plus sitemap, robots, manifest and social cards |
| `src/layouts/Base.astro` | `<head>`, header, intro loader. `Inner.astro` adds the footer and inner-page styles |
| `src/home/` | Home page: one React island driven by `engine.ts` (see `DESIGN.md`) |
| `src/components/` | `.astro` is static. `.tsx` is an island, or static markup an island also uses |
| `src/scripts/inner-page.ts` | Smooth scroll and scroll reveals on inner pages |
| `src/lib/` | Content (`cases.ts`, `services.ts`), SEO, email, Turnstile |
| `src/middleware.ts` | Turnstile check in front of every `/api/*` route |
| `integrations/site.ts` | Resizes the PNGs listed in `src/lib/images.ts`; inlines public env vars |

Navigation is client-side (`ClientRouter`). The header, loader and mobile menu persist between pages, so scripts that touch
page content must set up on `astro:after-swap` and clean up on `astro:before-swap`.

Redirects live in `astro.config.ts`; security headers in `vercel.json`.
