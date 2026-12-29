import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { onStageReady } from "@/lib/stage";
import { isHubCovered } from "./hubCover";
import { createWaves } from "./waveCanvas";
import { HERO_WAVES } from "./waves";

/**
 * Hero backdrop: two ribbons of fine wave lines. Each one
 * enters a little above a bottom corner and sweeps diagonally up to meet the
 * other at the top centre, so the eye is led inward/upward. The ribbons slowly
 * undulate, sparks of light travel along them toward the centre, and the whole
 * thing drifts a few px against the cursor for depth.
 * Drawing lives in waveCanvas.ts; this is the hero's own entrance.
 */
export default function HeroWaves() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const waves = createWaves(canvas, HERO_WAVES);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => waves.destroy();

    let visible = true;
    let entrance: gsap.core.Timeline | null = null;
    let sparks: gsap.core.Tween[] = [];
    waves.animate(
      () => visible && !isHubCovered(),
      () => Boolean(entrance?.isActive()),
    );

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(canvas);

    // Entrance: lines draw in from the corners toward the centre on the intro's cue.
    waves.lines.flat().forEach((line) => (line.draw = 0));
    const unsubscribe = onStageReady(() => {
      entrance = gsap.timeline();
      waves.lines.forEach((lines) => {
        entrance!.to(lines, { draw: 1, duration: 2.4, ease: "power3.inOut", stagger: { each: 0.06, from: "center" } }, 0);
      });
      // Sparks start travelling once the lines are in.
      sparks = waves.launchSparks({ duration: [4.5, 7], pause: [0.4, 2.2], delay: 1.6, each: 0.35 });
    });

    return () => {
      unsubscribe();
      io.disconnect();
      entrance?.kill();
      sparks.forEach((spark) => spark.kill());
      waves.destroy();
    };
  }, []);

  return <canvas ref={ref} className="hero-waves" aria-hidden="true" />;
}
