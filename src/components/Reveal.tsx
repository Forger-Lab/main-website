"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { setupGsap } from "@/lib/gsap";

/** Fade-up on scroll. With `stagger`, animates the direct children one after another. */
export default function Reveal({ children, className, stagger = false }: { children: ReactNode; className?: string; stagger?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const gsap = setupGsap();
    const el = ref.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(stagger ? Array.from(el.children) : el, {
        opacity: 0, y: 40, duration: 0.9, stagger: stagger ? 0.1 : 0,
        scrollTrigger: { trigger: el, start: "top 86%", once: true },
      });
    });
    return () => mm.revert();
  }, [stagger]);
  return <div ref={ref} className={className}>{children}</div>;
}
