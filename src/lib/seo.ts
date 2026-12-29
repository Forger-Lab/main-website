import { SITE_NAME, SITE_URL } from "./site";

export type OgImage = { path: string; alt: string };

export type SeoProps = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  keywords?: string[];
  /** Use `title` as is, without the site name appended. */
  absoluteTitle?: boolean;
  noIndex?: boolean;
  ogImage?: OgImage;
};

export const DEFAULT_OG_IMAGE: OgImage = {
  path: "/opengraph-image.png",
  alt: "SolvoLab — Reliable systems for business growth",
};

/** Absolute URL without a trailing slash, the canonical form for every page. */
export function absoluteUrl(path: string): string {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return clean ? `${SITE_URL}/${clean}` : SITE_URL;
}

export function fullTitle({ title, absoluteTitle }: Pick<SeoProps, "title" | "absoluteTitle">): string {
  return absoluteTitle ? title : `${title} | ${SITE_NAME}`;
}
