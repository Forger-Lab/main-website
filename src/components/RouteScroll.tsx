"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "@/lib/gsap";

/** On client navigation: jump to top, then let ScrollTrigger re-measure the new page. */
export default function RouteScroll() {
  const path = usePathname();
  useEffect(() => {
    // A URL with a #fragment is a link into the page (e.g. /#leads): leave that position alone.
    if (window.location.hash) return;
    if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    return () => window.clearTimeout(id);
  }, [path]);
  return null;
}
