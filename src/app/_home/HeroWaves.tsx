"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { onStageReady } from "@/lib/stage";

/**
 * Hero backdrop: two ribbons of fine wave lines in the logo gradient. Each one
 * enters a little above a bottom corner and sweeps diagonally up to meet the
 * other at the top centre, so the eye is led inward/upward. The ribbons slowly
 * undulate, sparks of light travel along them toward the centre, and the whole
 * thing drifts a few px against the cursor for depth.
 */
const W = 1440;
const H = 900;
const LINES = 14;
const SAMPLES = 34;
const PULSES = [2, 5, 8, 11]; // which lines carry a travelling spark

type Pt = [number, number];

// Base path (left side): bottom-left edge → top centre.
const P0: Pt = [-90, 610];
const P1: Pt = [250, 590];
// Ends behind the nav bar at the top centre; the lines fade out before they bunch up.
const P2: Pt = [470, 290];
const P3: Pt = [722, 8];

const bez = (s: number, a: number, b: number, c: number, d: number) => {
  const u = 1 - s;
  return u * u * u * a + 3 * u * u * s * b + 3 * u * s * s * c + s * s * s * d;
};
const bezD = (s: number, a: number, b: number, c: number, d: number) => {
  const u = 1 - s;
  return 3 * u * u * (b - a) + 6 * u * s * (c - b) + 3 * s * s * (d - c);
};

/** One line of the ribbon at a given phase, as a smooth SVG path. */
function linePath(i: number, phase: number, mirror: boolean): string {
  const t = i / (LINES - 1);
  const pts: Pt[] = [];
  for (let k = 0; k <= SAMPLES; k++) {
    const s = k / SAMPLES;
    const x = bez(s, P0[0], P1[0], P2[0], P3[0]);
    const y = bez(s, P0[1], P1[1], P2[1], P3[1]);
    const dx = bezD(s, P0[0], P1[0], P2[0], P3[0]);
    const dy = bezD(s, P0[1], P1[1], P2[1], P3[1]);
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    // Ribbon is wide at the edge and gathers toward the centre; the sine twists it.
    const width = 300 * (1 - s) + 18;
    const amp = 46 * (1 - s * 0.7);
    const off = (t - 0.5) * width + amp * Math.sin(Math.PI * 2 * 1.15 * s + phase + t * 1.7);
    const px = x + nx * off;
    pts.push([mirror ? W - px : px, y + ny * off]);
  }
  // Catmull-Rom → cubic Béziers.
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let k = 0; k < pts.length - 1; k++) {
    const p0 = pts[k - 1] ?? pts[k];
    const p1 = pts[k];
    const p2 = pts[k + 1];
    const p3 = pts[k + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

const SIDES = [
  { key: "l", mirror: false, grad: "hw-grad-l" },
  { key: "r", mirror: true, grad: "hw-grad-r" },
] as const;

export default function HeroWaves() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sides = SIDES.map((side) => ({
      ...side,
      lines: Array.from(svg.querySelectorAll<SVGPathElement>(`[data-side="${side.key}"] .hw-line`)),
      pulses: Array.from(svg.querySelectorAll<SVGPathElement>(`[data-side="${side.key}"] .hw-pulse`)),
    }));
    const allLines = sides.flatMap((s) => s.lines);
    const allPulses = sides.flatMap((s) => s.pulses);
    const drift = svg.querySelector<SVGGElement>(".hw-drift");

    if (reduce) {
      gsap.set(allLines, { opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {}, svg);
    let visible = true;
    let phase = 0;

    // Living motion: re-shape every line each frame while the hero is on screen.
    const tick = (_t: number, dt: number) => {
      if (!visible) return;
      phase += dt * 0.00032;
      sides.forEach(({ lines, pulses, mirror }) => {
        lines.forEach((el, i) => el.setAttribute("d", linePath(i, phase, mirror)));
        pulses.forEach((el, j) => el.setAttribute("d", linePath(PULSES[j], phase, mirror)));
      });
    };
    gsap.ticker.add(tick);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(svg);

    // Cursor drift (opposite the cursor, a few px) for a sense of depth.
    let onMove: ((e: PointerEvent) => void) | null = null;
    if (drift && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const dx = gsap.quickTo(drift, "x", { duration: 1.6, ease: "power3.out" });
      const dy = gsap.quickTo(drift, "y", { duration: 1.6, ease: "power3.out" });
      onMove = (e) => {
        dx(-(e.clientX / window.innerWidth - 0.5) * 24);
        dy(-(e.clientY / window.innerHeight - 0.5) * 16);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    // Entrance: lines draw in from the corners toward the centre on the intro's cue.
    gsap.set(allLines, { strokeDasharray: 1, strokeDashoffset: 1, opacity: 1 });
    gsap.set(allPulses, { opacity: 0 });
    const unsubscribe = onStageReady(() => {
      ctx.add(() => {
        const tl = gsap.timeline();
        sides.forEach(({ lines }) => {
          tl.to(
            lines,
            {
              strokeDashoffset: 0,
              duration: 2.4,
              ease: "power3.inOut",
              stagger: { each: 0.06, from: "center" },
            },
            0,
          );
        });
        tl.set(allLines, { clearProps: "strokeDasharray,strokeDashoffset" });
        // Sparks start travelling once the lines are in.
        allPulses.forEach((p, i) => {
          gsap.set(p, { opacity: 1, strokeDashoffset: 0 });
          gsap.to(p, {
            strokeDashoffset: -1,
            duration: gsap.utils.random(4.5, 7),
            ease: "power1.inOut",
            repeat: -1,
            repeatDelay: gsap.utils.random(0.4, 2.2),
            delay: 1.6 + i * 0.35,
          });
        });
      });
    });

    return () => {
      unsubscribe();
      gsap.ticker.remove(tick);
      io.disconnect();
      if (onMove) window.removeEventListener("pointermove", onMove);
      ctx.revert();
      gsap.killTweensOf([...allLines, ...allPulses]);
    };
  }, []);

  return (
    <svg
      ref={ref}
      className="hero-waves"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Edge → centre: fades in from the corner, peaks mid-way, and is fully gone
            before the lines gather toward the meeting point behind the nav. */}
        <linearGradient id="hw-grad-l" gradientUnits="userSpaceOnUse" x1="0" y1="760" x2="720" y2="8">
          <stop offset="0" stopColor="#7E2CB4" stopOpacity="0.2" />
          <stop offset="0.3" stopColor="#9B3BD6" stopOpacity="0.95" />
          <stop offset="0.68" stopColor="#E0129B" stopOpacity="0.65" />
          <stop offset="0.88" stopColor="#F40096" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hw-grad-l-spark" gradientUnits="userSpaceOnUse" x1="0" y1="760" x2="720" y2="8">
          <stop offset="0" stopColor="#FFC9EE" stopOpacity="0" />
          <stop offset="0.3" stopColor="#FFC9EE" stopOpacity="1" />
          <stop offset="0.68" stopColor="#FFC9EE" stopOpacity="0.8" />
          <stop offset="0.86" stopColor="#FFC9EE" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hw-grad-r" gradientUnits="userSpaceOnUse" x1={W} y1="760" x2="720" y2="8">
          <stop offset="0" stopColor="#7E2CB4" stopOpacity="0.2" />
          <stop offset="0.3" stopColor="#9B3BD6" stopOpacity="0.95" />
          <stop offset="0.68" stopColor="#E0129B" stopOpacity="0.65" />
          <stop offset="0.88" stopColor="#F40096" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hw-grad-r-spark" gradientUnits="userSpaceOnUse" x1={W} y1="760" x2="720" y2="8">
          <stop offset="0" stopColor="#FFC9EE" stopOpacity="0" />
          <stop offset="0.3" stopColor="#FFC9EE" stopOpacity="1" />
          <stop offset="0.68" stopColor="#FFC9EE" stopOpacity="0.8" />
          <stop offset="0.86" stopColor="#FFC9EE" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="hw-focus" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#8D00BA" stopOpacity="0.32" />
          <stop offset="1" stopColor="#8D00BA" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="hw-drift">
        {/* soft glow where the ribbons meet */}
        <ellipse cx={W / 2} cy="20" rx="440" ry="200" fill="url(#hw-focus)" />
        {SIDES.map((side) => (
          <g key={side.key} data-side={side.key}>
            {Array.from({ length: LINES }, (_, i) => {
              const t = i / (LINES - 1);
              return (
                <path
                  key={i}
                  className="hw-line"
                  d={linePath(i, 0, side.mirror)}
                  pathLength={1}
                  stroke={`url(#${side.grad})`}
                  // brighter through the middle of the ribbon
                  strokeOpacity={Number((0.35 + 0.65 * Math.sin(Math.PI * t)).toFixed(3))}
                />
              );
            })}
            {PULSES.map((i) => (
              <path key={`p${i}`} className="hw-pulse" d={linePath(i, 0, side.mirror)} pathLength={1} stroke={`url(#${side.grad}-spark)`} />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}
