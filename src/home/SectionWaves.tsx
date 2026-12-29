import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { createWaves } from "./waveCanvas";
import type { WaveVariant } from "./waves";

/**
 * Backdrop waves for a home section, in the hero's line language
 * (see waves.ts for the variants, waveCanvas.ts for the drawing). The lines
 * draw in every time the section comes on screen, undulate while visible,
 * carry travelling sparks and drift gently against the cursor.
 */
export default function SectionWaves({ variant, className = "" }: { variant: WaveVariant; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const waves = createWaves(canvas, variant);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => waves.destroy();

    let visible = false;
    let sparks: gsap.core.Tween[] = [];
    let drawIn: gsap.core.Timeline | null = null;
    waves.animate(
      () => visible,
      () => Boolean(drawIn?.isActive()),
    );

    const stopSparks = () => {
      sparks.forEach((spark) => spark.kill());
      sparks = [];
      waves.sparks.flat().forEach((spark) => (spark.on = false));
    };
    const clearLines = () => waves.lines.flat().forEach((line) => (line.draw = 0));
    clearLines();

    // Every entrance: lines draw in from their edge toward the focal point.
    const enter = () => {
      drawIn?.kill();
      stopSparks();
      clearLines();
      drawIn = gsap.timeline({ delay: 0.15 });
      waves.lines.forEach((lines, r) => {
        drawIn!.to(
          lines,
          { draw: 1, duration: 2.2, ease: "power3.inOut", stagger: { each: 0.05, from: "center" } },
          r * 0.18,
        );
      });
      drawIn.call(() => {
        sparks = waves.launchSparks({ duration: [4.2, 6.5], pause: [0.3, 1.8], delay: 0, each: 0.3 });
      });
    };

    const io = new IntersectionObserver(([e]) => {
      const now = e.isIntersecting;
      if (now && !visible) enter();
      if (!now && visible) {
        drawIn?.kill();
        stopSparks();
        clearLines(); // so the next entrance doesn't open on the old lines
      }
      visible = now;
    });
    io.observe(canvas);

    return () => {
      io.disconnect();
      drawIn?.kill();
      stopSparks();
      waves.destroy();
    };
  }, [variant]);

  return <canvas ref={ref} className={`section-waves ${className}`.trim()} aria-hidden="true" />;
}
