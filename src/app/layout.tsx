import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./header.css";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import Analytics from "@/components/Analytics";
import SiteLoader from "@/components/SiteLoader";
import MagneticHover from "@/components/MagneticHover";
import { organizationGraph } from "@/lib/schema";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["italic", "normal"],
  display: "swap",
});

// Display face for hero headlines (SIL OFL, see fonts/sansation/OFL.txt).
// Only Bold is loaded for now; Light/Regular are in the same folder if needed.
const sansation = localFont({
  src: [{ path: "./fonts/sansation/Sansation-Bold.ttf", weight: "700", style: "normal" }],
  variable: "--font-sansation",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#140B1E",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  referrer: "origin-when-cross-origin",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${sansation.variable}`}>
      <body>
        <JsonLd data={organizationGraph()} />
        <Suspense fallback={null}>
          <Header />
        </Suspense>
        {children}
        {/* After children so SmoothScroll's Lenis exists when the loader mounts and can pause it. */}
        <SiteLoader />
        <noscript>
          <style>{`.site-loader{display:none!important}html{overflow:auto!important}`}</style>
        </noscript>
        <MagneticHover />
        <Analytics />
      </body>
    </html>
  );
}
