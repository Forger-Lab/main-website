"use client";
import { useEffect, useId, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { ribbonLine, WAVE_H, WAVE_W, type WaveVariant } from "./waves";

/**
 * Backdrop waves for a home section, in the hero's line language
 * (see waves.ts for the variants). The lines draw in every time the section
 * comes on screen, undulate while visible, carry travelling sparks and drift
 * gently against the cursor.
 */
export default function SectionWaves({ variant, className = "" }: { variant: WaveVariant; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const groups = variant.ribbons.map((ribbon, r) => ({
      ribbon,
      lines: Array.from(svg.querySelectorAll<SVGPathElement>(`[data-ribbon="${r}"] .sw-line`)),
      sparks: Array.from(svg.querySelectorAll<SVGPathElement>(`[data-ribbon="${r}"] .sw-spark`)),
    }));
    const allLines = groups.flatMap((g) => g.lines);
    const allSparks = groups.flatMap((g) => g.sparks);
    const drift = svg.querySelector<SVGGElement>(".sw-drift");
    if (reduce) return;

    let visible = false;
    let phase = 0;
    let sparkTweens: gsap.core.Tween[] = [];
    let drawIn: gsap.core.Timeline | null = null;

    const tick = (_t: number, dt: number) => {
      if (!visible) return;
      phase += dt * variant.speed;
      groups.forEach(({ ribbon, lines, sparks }) => {
        lines.forEach((el, i) => el.setAttribute("d", ribbonLine(ribbon, i, phase)));
        sparks.forEach((el, j) => el.setAttribute("d", ribbonLine(ribbon, ribbon.sparks[j], phase)));
      });
    };
    gsap.ticker.add(tick);

    const stopSparks = () => {
      sparkTweens.forEach((t) => t.kill());
      sparkTweens = [];
      gsap.set(allSparks, { opacity: 0 });
    };

    // Every entrance: lines draw in from their edge toward the focal point.
    const enter = () => {
      drawIn?.kill();
      stopSparks();
      gsap.set(allLines, { strokeDasharray: 1, strokeDashoffset: 1 });
      drawIn = gsap.timeline({ delay: 0.15 });
      groups.forEach(({ lines }, r) => {
        drawIn!.to(
          lines,
          { strokeDashoffset: 0, duration: 2.2, ease: "power3.inOut", stagger: { each: 0.05, from: "center" } },
          r * 0.18,
        );
      });
      drawIn.set(allLines, { clearProps: "strokeDasharray,strokeDashoffset" });
      drawIn.call(() => {
        sparkTweens = allSparks.map((p, i) => {
          gsap.set(p, { opacity: 1, strokeDashoffset: 0 });
          return gsap.to(p, {
            strokeDashoffset: -1,
            duration: gsap.utils.random(4.2, 6.5),
            ease: "power1.inOut",
            repeat: -1,
            repeatDelay: gsap.utils.random(0.3, 1.8),
            delay: i * 0.3,
          });
        });
      });
    };

    const io = new IntersectionObserver(([e]) => {
      const now = e.isIntersecting;
      if (now && !visible) enter();
      if (!now && visible) {
        drawIn?.kill();
        stopSparks();
      }
      visible = now;
    });
    io.observe(svg);

    let onMove: ((e: PointerEvent) => void) | null = null;
    if (drift && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const qx = gsap.quickTo(drift, "x", { duration: 1.6, ease: "power3.out" });
      const qy = gsap.quickTo(drift, "y", { duration: 1.6, ease: "power3.out" });
      onMove = (e) => {
        if (!visible) return;
        qx(-(e.clientX / window.innerWidth - 0.5) * variant.drift[0]);
        qy(-(e.clientY / window.innerHeight - 0.5) * variant.drift[1]);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      if (onMove) window.removeEventListener("pointermove", onMove);
      drawIn?.kill();
      sparkTweens.forEach((t) => t.kill());
      gsap.killTweensOf([...allLines, ...allSparks]);
    };
  }, [variant]);

  const { focus } = variant;
  return (
    <svg
      ref={ref}
      className={`section-waves ${className}`.trim()}
      viewBox={`0 0 ${WAVE_W} ${WAVE_H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {variant.ribbons.map((r, i) => (
          <g key={i}>
            <linearGradient id={`${uid}-g${i}`} gradientUnits="userSpaceOnUse" x1={r.P0[0]} y1={r.P0[1]} x2={r.P3[0]} y2={r.P3[1]}>
              {r.stops.map(([o, c, a]) => (
                <stop key={o} offset={o} stopColor={c} stopOpacity={a} />
              ))}
            </linearGradient>
            <linearGradient id={`${uid}-s${i}`} gradientUnits="userSpaceOnUse" x1={r.P0[0]} y1={r.P0[1]} x2={r.P3[0]} y2={r.P3[1]}>
              {r.sparkStops.map(([o, c, a]) => (
                <stop key={o} offset={o} stopColor={c} stopOpacity={a} />
              ))}
            </linearGradient>
          </g>
        ))}
        {focus && (
          <radialGradient id={`${uid}-f`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={focus.color} stopOpacity={focus.opacity} />
            <stop offset="1" stopColor={focus.color} stopOpacity="0" />
          </radialGradient>
        )}
      </defs>

      <g className="sw-drift">
        {focus && <ellipse cx={focus.cx} cy={focus.cy} rx={focus.rx} ry={focus.ry} fill={`url(#${uid}-f)`} />}
        {variant.ribbons.map((r, ri) => (
          <g key={ri} data-ribbon={ri}>
            {Array.from({ length: r.lines }, (_, i) => {
              const t = r.lines > 1 ? i / (r.lines - 1) : 0.5;
              return (
                <path
                  key={i}
                  className="sw-line"
                  d={ribbonLine(r, i, 0)}
                  pathLength={1}
                  stroke={`url(#${uid}-g${ri})`}
                  strokeOpacity={Number((0.35 + 0.65 * Math.sin(Math.PI * t)).toFixed(3))}
                />
              );
            })}
            {r.sparks.map((i) => (
              <path key={`s${i}`} className="sw-spark" d={ribbonLine(r, i, 0)} pathLength={1} stroke={`url(#${uid}-s${ri})`} />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}
