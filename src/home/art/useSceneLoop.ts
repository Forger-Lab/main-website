import { useEffect, type RefObject } from "react";
import { gsap, setupGsap } from "@/lib/gsap";

/** A looping drawing: its timeline, plus an optional painter for parts driven by plain numbers. */
export type Loop = { tl: gsap.core.Timeline; paint?: () => void };

/**
 * Plays a scene's drawing (DESIGN.md → Scene drawings). It holds its first frame
 * until the scene's entrance has finished (`mappy:scene-settled`), eases into
 * motion, and goes back to the first frame on `mappy:scene-leave`. It also rests
 * while the drawing can't be seen (the scene's second view is up). Reduced
 * motion gets one still: the moment at `still` seconds that tells the story.
 */
export function useSceneLoop(ref: RefObject<SVGSVGElement | null>, scene: string, build: (svg: SVGSVGElement) => Loop, still: number) {
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    setupGsap();
    let loop!: Loop;
    const ctx = gsap.context(() => {
      loop = build(svg);
    }, svg);
    const { tl, paint } = loop;
    if (paint) tl.eventCallback("onUpdate", paint);
    const hold = (at: number) => {
      tl.pause(at);
      paint?.();
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hold(still);
      return () => ctx.revert();
    }

    hold(0);
    let on = false;
    const mine = (e: Event) => (e as CustomEvent<{ id?: string }>).detail?.id === scene;
    const onSettled = (e: Event) => {
      if (!mine(e) || on) return;
      on = true;
      tl.timeScale(0.05).play(0);
      gsap.to(tl, { timeScale: 1, duration: 0.9, ease: "power2.in", overwrite: true });
    };
    const onLeave = (e: Event) => {
      if (!mine(e)) return;
      on = false;
      gsap.killTweensOf(tl);
      hold(0);
    };
    document.addEventListener("mappy:scene-settled", onSettled);
    document.addEventListener("mappy:scene-leave", onLeave);
    const watch = window.setInterval(() => {
      if (!on) return;
      const seen = svg.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;
      if (seen === tl.paused()) tl.paused(!seen);
    }, 300);

    return () => {
      window.clearInterval(watch);
      document.removeEventListener("mappy:scene-settled", onSettled);
      document.removeEventListener("mappy:scene-leave", onLeave);
      gsap.killTweensOf(tl);
      ctx.revert();
    };
  }, [ref, scene, build, still]);
}

/** The hero card's star, centred on 0,0 with a radius of 12. It stands for the client's brand. */
export const STAR = "M0-12c1.2 7.6 4.4 10.8 12 12-7.6 1.2-10.8 4.4-12 12-1.2-7.6-4.4-10.8-12-12 7.6-1.2 10.8-4.4 12-12Z";

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
export const smooth = (n: number) => {
  const t = clamp01(n);
  return t * t * (3 - 2 * t);
};
