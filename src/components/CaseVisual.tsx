"use client";
import { useEffect, useId, useRef } from "react";
import { setupGsap } from "@/lib/gsap";
import type { Visual, Market } from "@/lib/cases";
import Flags from "./Flags";

/* Visuals are drawn in code and plot only facts from the brief. Animations run once when scrolled into view;
   with reduced motion the finished state is shown. */

const Flow = ({ steps }: { steps: string[] }) => (
  <ol className="flow">
    {steps.map((s, i) => (
      <li key={s} data-pop>
        <span>{s}</span>
        {i < steps.length - 1 && <em aria-hidden="true">→</em>}
      </li>
    ))}
  </ol>
);

export default function CaseVisual({ visual, market }: { visual: Visual; market: Market }) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");

  useEffect(() => {
    const gsap = setupGsap();
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 82%", once: true } });
      if (visual.kind === "dots") {
        const dots = el.querySelectorAll(".dots i");
        const counter = el.querySelector<HTMLElement>("[data-count]")!;
        const o = { v: 0 };
        gsap.set(dots, { scale: 0, opacity: 0 });
        counter.textContent = "0";
        const each = Math.min(0.0045, 2.2 / visual.dots);
        tl.to(dots, { scale: 1, opacity: 1, duration: 0.35, stagger: { each } }, 0)
          .to(o, { v: visual.counter.to, duration: 2.4, ease: "none", onUpdate: () => { counter.textContent = Math.round(o.v).toLocaleString("en-US"); } }, 0);
      } else if (visual.kind === "curve") {
        const line = el.querySelector(".line");
        gsap.set(line, { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.set(el.querySelectorAll(".area, .node, .halo, .tag"), { opacity: 0 });
        tl.to(line, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut" }, 0)
          .to(el.querySelector(".area"), { opacity: 1, duration: 1.4 }, 0.6)
          .to(el.querySelectorAll(".node"), { opacity: 1, duration: 0.5, stagger: 0.6 }, 0.5)
          .to(el.querySelectorAll(".tag"), { opacity: 1, duration: 0.6, stagger: 0.5 }, 0.7);
        const halo = el.querySelector(".halo");
        if (halo) tl.to(halo, { opacity: 1, duration: 0.2 }, 1.9).fromTo(halo, { attr: { r: 8 } }, { attr: { r: 22 }, opacity: 0, duration: 1.4, repeat: -1, ease: "power1.out" }, 2);
      } else {
        gsap.set(el.querySelectorAll(".step"), { opacity: 0, y: 16 });
        tl.to(el.querySelectorAll(".step"), { opacity: 1, y: 0, duration: 0.6, stagger: 0.35 }, 0)
          .from(el.querySelector(".rail-fill"), { scaleX: 0, transformOrigin: "left center", duration: 1.6, ease: "power2.inOut" }, 0.2);
      }
      tl.from(el.querySelectorAll("[data-pop]"), { opacity: 0, y: 14, duration: 0.5, stagger: 0.12 }, 1.2);
    });
    return () => mm.revert();
  }, [visual]);

  if (visual.kind === "dots") {
    return (
      <div className="viz glass" ref={root}>
        <div className="viz-head">
          <span className="chip soft">{visual.chip}</span>
          <span className="viz-count"><b data-count>{visual.counter.to.toLocaleString("en-US")}</b>{visual.counter.suffix ?? ""} {visual.counter.label}</span>
        </div>
        <div className="dots" style={{ ["--cols" as string]: visual.dots <= 100 ? 20 : 25 }} aria-hidden="true">
          {Array.from({ length: visual.dots }, (_, i) => <i key={i} />)}
        </div>
        <div className="viz-foot">
          {visual.foot.map((f) => (<div key={f.s}><b>{f.b}</b><span>{f.s}</span></div>))}
        </div>
        <Flow steps={visual.flow} />
      </div>
    );
  }

  if (visual.kind === "curve") {
    const stroke = visual.tone === "ink" ? "#1A1328" : "#5E3FD1";
    const fill = visual.tone === "ink" ? "#5E3FD1" : "#C92EAE";
    const path = visual.mid
      ? "M30,230 C120,226 190,205 260,150 S420,60 490,30"
      : "M30,230 C140,228 210,215 290,160 S420,52 490,34";
    const endY = visual.mid ? 30 : 34;
    return (
      <div className="viz glass" ref={root}>
        <div className="viz-head">
          <span className="chip soft">{visual.chip}</span>
          <span className="viz-count"><Flags market={market} size={20} /></span>
        </div>
        <div className="curve-wrap">
          <svg viewBox="0 0 520 250" role="img" aria-label={`${visual.start} to ${visual.end}`}>
            <defs>
              <linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={fill} stopOpacity=".28" />
                <stop offset="1" stopColor={fill} stopOpacity="0" />
              </linearGradient>
            </defs>
            <g stroke="#1A1328" strokeOpacity=".10">
              {[50, 110, 170, 230].map((y) => <line key={y} x1="20" x2="500" y1={y} y2={y} />)}
            </g>
            <path className="area" d={`${path} L490,230 L30,230 Z`} fill={`url(#g${uid})`} />
            <path className="line" pathLength={1} d={path} fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
            <circle className="node" cx="30" cy="230" r="7" fill="#5E3FD1" />
            {visual.mid && <circle className="node" cx="260" cy="150" r="9" fill="#C92EAE" />}
            <circle className="node" cx="490" cy={endY} r="10" fill="#140B1E" />
            <circle className="halo" cx="490" cy={endY} r="8" fill="none" stroke="#C92EAE" strokeWidth="2" />
          </svg>
          <span className="tag start">{visual.start}</span>
          {visual.mid && <span className="tag mid">{visual.mid}</span>}
          <span className="tag end">{visual.end}</span>
        </div>
        <Flow steps={visual.flow} />
      </div>
    );
  }

  return (
    <div className="viz glass" ref={root}>
      <div className="viz-head">
        <span className="chip soft">{visual.chip}</span>
        <span className="viz-count"><Flags market={market} size={20} /></span>
      </div>
      <div className="rail">
        <div className="rail-line"><div className="rail-fill" /></div>
        <ol>
          {visual.steps.map((s) => (
            <li key={s.label} className={`step ${s.state}`}>
              <i aria-hidden="true">{s.state === "done" && <svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3.2L13 4.8" /></svg>}</i>
              <span>{s.label}</span>
            </li>
          ))}
        </ol>
      </div>
      <Flow steps={visual.flow} />
    </div>
  );
}
