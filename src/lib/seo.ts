import type { Metadata } from "next";
import { SITE_NAME } from "./site";

export type SeoMetadataOptions = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  keywords?: string[];
  absoluteTitle?: boolean;
  noIndex?: boolean;
  hasCustomOg?: boolean;
};

const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "SolvoLab — Reliable systems for business growth",
};

/** Build consistent page metadata with canonical URL, Open Graph, and Twitter cards. */
export function buildMetadata({
  title,
  description,
  path,
  type = "website",
  keywords,
  absoluteTitle = false,
  noIndex = false,
  hasCustomOg = false,
}: SeoMetadataOptions): Metadata {
  const canonicalPath = path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}`;
  const ogTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: ogTitle,
      description,
      url: canonicalPath,
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      ...(hasCustomOg ? {} : { images: [DEFAULT_OG_IMAGE] }),
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      ...(hasCustomOg ? {} : { images: [DEFAULT_OG_IMAGE] }),
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
  };
}
