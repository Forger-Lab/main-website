import { mkdir, readdir, stat } from "node:fs/promises";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import sharp from "sharp";
import { loadEnv } from "vite";
import { IMG_DIRS, IMG_WIDTHS } from "../src/lib/images";

/** Resized WebP copies of the PNGs that `Img` serves, skipping any that are up to date. */
async function buildImages(publicDir: string) {
  const out = join(publicDir, "_img");
  await mkdir(out, { recursive: true });
  const mtime = (file: string) => stat(file).then((s) => s.mtimeMs, () => 0);

  for (const dir of IMG_DIRS) {
    for (const file of await readdir(join(publicDir, dir))) {
      if (!file.endsWith(".png")) continue;
      const src = join(publicDir, dir, file);
      const srcTime = await mtime(src);
      await Promise.all(
        IMG_WIDTHS.map(async (width) => {
          const dest = join(out, `${basename(file, ".png")}-${width}.webp`);
          if ((await mtime(dest)) >= srcTime) return;
          await sharp(src).resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(dest);
        }),
      );
    }
  }
}

/** Project glue: resized images, and public env vars inlined for server and browser code alike. */
export default function site(): AstroIntegration {
  return {
    name: "solvolab:site",
    hooks: {
      "astro:config:setup": async ({ command, config, updateConfig }) => {
        await buildImages(fileURLToPath(config.publicDir));

        const mode = command === "dev" ? "development" : "production";
        const env = loadEnv(mode, fileURLToPath(config.root), "");
        const pick = (...names: string[]) => JSON.stringify(names.map((n) => env[n]).find(Boolean) ?? "");
        updateConfig({
          vite: {
            define: {
              __SITE_URL__: pick("PUBLIC_SITE_URL", "NEXT_PUBLIC_SITE_URL"),
              __GA_ID__: pick("PUBLIC_GA_ID", "NEXT_PUBLIC_GA_ID"),
              __AHREFS_KEY__: pick("PUBLIC_AHREFS_KEY", "NEXT_PUBLIC_AHREFS_KEY"),
              __TURNSTILE_SITE_KEY__: pick("PUBLIC_TURNSTILE_SITE_KEY", "NEXT_PUBLIC_TURNSTILE_SITE_KEY", "TURNSTILE_SITE_KEY"),
            },
          },
        });
      },
    },
  };
}
