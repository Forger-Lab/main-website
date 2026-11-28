"use client";
import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { setupGsap, SplitText } from "@/lib/gsap";
import { onReady } from "@/lib/ready";

type Props = {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  /** true = play as soon as the preloader finishes (hero). Otherwise plays when scrolled into view. */
  immediate?: boolean;
};

/** Line-by-line masked headline reveal. One pattern, reused everywhere. */
export default function RevealText({ as: Tag = "h2", className, children, immediate = false }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const gsap = setupGsap();
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      let started = !immediate;
      let tween: gsap.core.Tween | undefined;
      const split = SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          tween = gsap.from(self.lines, {
            yPercent: 110,
            duration: 0.95,
            stagger: 0.09,
            paused: !started,
            scrollTrigger: immediate ? undefined : { trigger: el, start: "top 88%", once: true },
          });
          return tween;
        },
      });
      const off = immediate ? onReady(() => { started = true; tween?.play(); }) : () => {};
      return () => { off(); split.revert(); };
    });
    return () => mm.revert();
  }, [immediate]);

  return <Tag ref={ref} className={className}>{children}</Tag>;
}
