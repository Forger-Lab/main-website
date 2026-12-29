import { useId } from "react";
import type { Visual, Market } from "@/lib/cases";
import Flags from "./Flags";

/* Visuals are drawn in code and plot only facts from the brief. scripts/inner-page.ts animates them once when
   scrolled into view; this is the finished state. */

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
  const uid = useId().replace(/:/g, "");

  if (visual.kind === "dots") {
    return (
      <div className="viz glass" data-viz={visual.kind}>
        <div className="viz-head">
          <span className="chip soft">{visual.chip}</span>
          <span className="viz-count"><b data-count={visual.counter.to}>{visual.counter.to.toLocaleString("en-US")}</b>{visual.counter.suffix ?? ""} {visual.counter.label}</span>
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
    const stroke = "#1A1328";
    const fill = visual.tone === "ink" ? "#1A1328" : "#5E3FD1";
    const path = visual.mid
      ? "M30,230 C120,226 190,205 260,150 S420,60 490,30"
      : "M30,230 C140,228 210,215 290,160 S420,52 490,34";
    const endY = visual.mid ? 30 : 34;
    return (
      <div className="viz glass" data-viz={visual.kind}>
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
            <circle className="node" cx="30" cy="230" r="7" fill="#1A1328" />
            {visual.mid && <circle className="node" cx="260" cy="150" r="9" fill="#5E3FD1" />}
            <circle className="node" cx="490" cy={endY} r="10" fill="#1A1328" />
            <circle className="halo" cx="490" cy={endY} r="8" fill="none" stroke="#1A1328" strokeWidth="2" />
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
    <div className="viz glass" data-viz={visual.kind}>
      <div className="viz-head">
        <span className="chip soft">{visual.chip}</span>
        <span className="viz-count"><Flags market={market} size={20} /></span>
      </div>
      <div className="rail">
        <div className="rail-line"><div className="rail-fill" /></div>
        <ol>
          {visual.steps.map((s) => (
            <li key={s.label} className={`step ${s.state}`}>
              <i aria-hidden="true">{s.state === "done" ? "✓" : ""}</i>
              <span>{s.label}</span>
            </li>
          ))}
        </ol>
      </div>
      <Flow steps={visual.flow} />
    </div>
  );
}
