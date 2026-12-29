import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { clamp01, smooth, useSceneLoop, type Loop } from "./useSceneLoop";

/**
 * "Some things shouldn't need doing twice." The day's tasks tumble in along a
 * tangle, go into the bolt slab from the hero, and leave in straight lanes,
 * each one ticked off. One long conveyor: it has no start or end.
 */
const HUB = { x: 372, y: 232 };
// Fitted by simulation: along these paths, at this COUNT, no two tasks ever touch.
// Change a path, a tile size or the COUNT and that has to be checked again.
const TANGLE = [
  "M8 82C24 75 57 45 93 48 129 51 189 81 195 98 202 115 155 130 129 135 103 141 73 143 62 129 51 115 48 79 72 63 96 46 152 28 187 41 222 55 231 104 256 135 280 166 303 191 314 204",
  "M8 288C9 290 0 301 15 296 31 291 59 279 88 263 118 246 177 228 170 209 163 191 69 160 52 168 36 177 65 233 82 255 99 277 110 291 141 283 173 275 221 222 245 212 269 202 264 228 268 232",
  "M8 356C18 368 21 410 59 419 97 428 194 416 205 401 217 386 148 350 117 340 85 330 45 329 43 349 41 369 81 432 108 444 136 456 163 431 186 413 209 395 205 368 230 351 254 334 298 329 314 324",
];
// each lane leaves the slab by its own edge
const LANES = [
  "M430 204C462 156 484 102 540 102H736",
  "M476 232H736",
  "M430 324C458 348 484 366 540 366H736",
];
const COUNT = 18; // a multiple of three keeps the lanes evenly spaced
const LOOP = 18; // seconds for one task's whole trip

/** 24px outlines, centred: enquiry, message, record, date, report, person */
const ICONS = [
  "M-10-7H10V7H-10ZM-10-6 0 2 10-6",
  "M-10-8H10V5H-1L-6 10V5H-10Z",
  "M-7-10H3L8-5V10H-7ZM-3-1H4M-3 4H4",
  "M-9-7H9V9H-9ZM-9-2H9M-4-10V-5M4-10V-5",
  "M-9 9V1M-3 9V-4M3 9V-1M9 9V-9",
  "M0-9A4.5 4.5 0 1 1-.01-9ZM-9 9C-8 0 8 0 9 9",
];

/** 0 at the slab's edge, 1 with a tile's room to spare: tasks shrink into the slab and grow out of it, never over it */
const room = (x: number, y: number) => {
  const dy = y - HUB.y;
  const below = dy > 62 ? dy - 62 : Math.min(0, dy); // the glass under the slab counts too
  return clamp01(((Math.abs(x - HUB.x) / 104 + Math.abs(below) / 57 - 1) * 50) / 36);
};

const SAMPLES = 240;
function sample(path: SVGPathElement) {
  const len = path.getTotalLength();
  const pts = Array.from({ length: SAMPLES + 1 }, (_, i) => path.getPointAtLength((i / SAMPLES) * len));
  return (p: number): [number, number] => {
    const f = Math.min(SAMPLES - 0.001, Math.max(0, p * SAMPLES));
    const i = Math.floor(f);
    const k = f - i;
    return [pts[i].x + (pts[i + 1].x - pts[i].x) * k, pts[i].y + (pts[i + 1].y - pts[i].y) * k];
  };
}

function build(svg: SVGSVGElement): Loop {
  const get = <T extends SVGElement>(c: string) => Array.from(svg.querySelectorAll<T>(c));
  const inPaths = get<SVGPathElement>(".xa-tangle").map(sample);
  const outPaths = get<SVGPathElement>(".xa-lane").map(sample);
  const tasks = get<SVGGElement>(".xa-task");
  const ticks = get<SVGGElement>(".xa-tick");
  const slab = svg.querySelector<SVGGElement>(".xa-slab")!;
  const echo = svg.querySelector<SVGElement>(".xa-echo")!;
  const s = { t: 0 };

  const paint = () => {
    tasks.forEach((task, i) => {
      const p = (s.t + i / COUNT) % 1;
      const lane = i % 3;
      let x: number, y: number, rot: number, size: number, alpha: number, done: number;
      if (p < 0.5) {
        const q = p * 2;
        [x, y] = inPaths[(lane * 2 + 1) % 3](q);
        const calm = 1 - smooth((q - 0.8) / 0.2);
        rot = (Math.sin(q * 17 + i * 1.7) * 26 + Math.sin(q * 7 + i) * 12) * calm;
        size = smooth(q / 0.07);
        alpha = smooth(q / 0.07);
        done = 0;
      } else {
        const q = (p - 0.5) * 2;
        [x, y] = outPaths[lane](q);
        rot = 0;
        size = 1;
        alpha = 1 - smooth((q - 0.88) / 0.1);
        done = smooth((q - 0.34) / 0.06);
      }
      size *= room(x, y);
      task.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${size.toFixed(3)})`);
      task.setAttribute("opacity", alpha.toFixed(2));
      ticks[i].setAttribute("transform", `translate(22 -22) scale(${done.toFixed(3)})`);
    });
    // a task lands exactly once per beat
    const beat = (s.t * COUNT) % 1;
    const dip = Math.sin(Math.min(1, beat * 2.4) * Math.PI) * 6;
    slab.setAttribute("transform", `translate(0 ${dip.toFixed(1)})`);
    echo.setAttribute("transform", `scale(${(1 + beat * 0.55).toFixed(3)})`);
    echo.setAttribute("opacity", ((1 - beat) ** 2 * 0.8).toFixed(2));
  };

  const tl = gsap.timeline({ repeat: -1 });
  tl.to(s, { t: 1, duration: LOOP, ease: "none" });
  return { tl, paint };
}

/** a rounded square lying flat, like the hero's slabs */
const Flat = ({ className, y = 0 }: { className: string; y?: number }) => (
  <g transform={`translate(0 ${y}) matrix(.8 .42 -.8 .42 0 0)`}>
    <rect className={className} x={-68} y={-68} width={136} height={136} rx={17} />
  </g>
);

export default function FasterArt() {
  const ref = useRef<SVGSVGElement>(null);
  useSceneLoop(ref, "automate", build, 0);
  return (
    <svg ref={ref} className="scene-art xa" viewBox="0 0 740 480" role="img" aria-label="Everyday tasks tumble in along a tangle of lines, pass through a magenta slab with a lightning bolt, and come out in straight lanes, ticked off.">
      {TANGLE.map((d) => <path key={d} className="xa-tangle" d={d} />)}
      {LANES.map((d) => <path key={d} className="xa-lane" d={d} />)}
      <g transform={`translate(${HUB.x} ${HUB.y})`}>
        <Flat className="xa-glass" y={62} />
        <Flat className="xa-glass" y={36} />
        <g className="xa-echo" opacity={0}><Flat className="xa-echo-line" y={6} /></g>
        <g className="xa-slab">
          <Flat className="xa-side" y={13} />
          <Flat className="bright" />
          <path className="ink" d="M6-17-6 2H3L0 17 12-2H3L6-17Z" transform="scale(2.3 1.24) translate(-3 0)" />
        </g>
      </g>
      {Array.from({ length: COUNT }, (_, i) => (
        <g key={i} className="xa-task" opacity={0}>
          <rect className="paper" x={-25} y={-25} width={50} height={50} rx={13} />
          <path className="xa-icon" d={ICONS[(i * 5 + Math.floor(i / 6)) % 6]} transform="scale(1.1)" />
          <g className="xa-tick" transform="scale(0)">
            <circle className="bright" r={11} />
            <path className="xa-check" d="M-4.6.2-1.4 3.6 4.8-3.4" />
          </g>
        </g>
      ))}
    </svg>
  );
}
