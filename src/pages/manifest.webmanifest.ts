import type { APIRoute } from "astro";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

const manifest = {
  name: SITE_NAME,
  short_name: SITE_NAME,
  description: SITE_DESCRIPTION,
  start_url: "/",
  display: "standalone",
  background_color: "#F7F3EE",
  theme_color: "#140B1E",
  icons: [
    { src: "/icon.png", sizes: "192x192", type: "image/png" },
    { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
  ],
};

export const GET: APIRoute = () =>
  new Response(JSON.stringify(manifest), { headers: { "Content-Type": "application/manifest+json" } });
