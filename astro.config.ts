import { defineConfig, fontProviders } from "astro/config";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";
import site from "./integrations/site";

const moved = (destination: string) => ({ status: 308 as const, destination });

export default defineConfig({
  output: "static",
  adapter: vercel(),
  trailingSlash: "never",
  integrations: [react(), site()],
  build: { inlineStylesheets: "always" },
  vite: { ssr: { external: ["@vercel/og"] } },
  // Latin subsets, self-hosted; licences sit next to each font
  fonts: [
    {
      name: "Inter",
      cssVariable: "--font-inter",
      provider: fontProviders.local(),
      fallbacks: ["sans-serif"],
      options: {
        variants: [{ src: ["./src/assets/fonts/inter/Inter-Variable.woff2"], weight: "100 900", style: "normal" }],
      },
    },
    {
      name: "Playfair Display",
      cssVariable: "--font-playfair",
      provider: fontProviders.local(),
      fallbacks: ["serif"],
      options: {
        variants: [
          { src: ["./src/assets/fonts/playfair-display/PlayfairDisplay-Variable.woff2"], weight: "400 900", style: "normal" },
          { src: ["./src/assets/fonts/playfair-display/PlayfairDisplay-Italic-Variable.woff2"], weight: "400 900", style: "italic" },
        ],
      },
    },
    {
      // Display face for headlines (SIL OFL, see src/assets/fonts/sansation/OFL.txt)
      name: "Sansation",
      cssVariable: "--font-sansation",
      provider: fontProviders.local(),
      fallbacks: ["sans-serif"],
      options: {
        variants: [{ src: ["./src/assets/fonts/sansation/Sansation-Bold.ttf"], weight: "700", style: "normal" }],
      },
    },
  ],
  redirects: {
    "/seo": moved("/services/seo"),
    "/web-development": moved("/services/web-development"),
    "/automation": moved("/services/ai-automation"),
    "/builds": moved("/services/ai-automation"),
    "/crm": moved("/services/ai-automation"),
    "/lead-capture": moved("/services/ai-automation"),
    "/privacy-policy": moved("/privacy"),
    "/terms-of-service": moved("/terms"),
    "/case-studies": moved("/work"),
    "/case-studies/[slug]": moved("/work/[slug]"),
    // Social cards already shared from the old site
    "/opengraph-image": moved("/opengraph-image.png"),
  },
});
