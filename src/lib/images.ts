/** Folders under public/ whose PNGs get resized copies, and the widths made. File names must be unique across folders. */
export const IMG_DIRS = ["brand/original", "clients"];
export const IMG_WIDTHS = [32, 64, 96, 128, 256, 384];

export function imgSrcSet(src: string): string | undefined {
  const dir = IMG_DIRS.find((d) => src.startsWith(`/${d}/`));
  if (!dir || !src.endsWith(".png")) return undefined;
  const name = src.slice(dir.length + 2, -".png".length);
  return IMG_WIDTHS.map((w) => `/_img/${name}-${w}.webp ${w}w`).join(", ");
}
