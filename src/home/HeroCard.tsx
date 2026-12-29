import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { DUR, EASE } from "@/lib/motion";
import { onStageReady } from "@/lib/stage";
import { rise } from "./entrances";
import Sweep from "@/components/Sweep";

/**
 * Hero "How do we do it?" card: one customer, start to finish. A dot leaves the
 * crowd and follows a line through three nodes, one per chapter. After "Get
 * found" more customers follow it, and "Deliver faster" takes them all in.
 *
 * - Idle: the line draws on to the next node, which lights up with its label
 *   and caption. Hovering/focusing a node takes over; leaving resumes the cycle.
 * - Scroll: each node carries data-hub-bubble, so the story engine can mark it
 *   as the next chapter. When a chapter opens (the hub goes inert) its node
 *   lights up and the cycle waits.
 */
type Step = {
  id: "website" | "leads" | "automate";
  title: string;
  caption: string;
  icon: React.ReactNode;
};

/** per-part timing for the icon loops: delay and duration in seconds */
const tw = (delay: number, dur: number) => ({ "--d": `${delay}s`, "--t": `${dur}s` }) as React.CSSProperties;

const STEPS: Step[] = [
  {
    id: "website",
    title: "Websites that stand out",
    caption: "Your website speaks before you do. The layer customers see first.",
    icon: (
      <svg viewBox="0 0 48 48" aria-hidden="true" className="ic-sparkle">
        <path className="i-star" d="M24 9c1.2 7.6 4.4 10.8 12 12-7.6 1.2-10.8 4.4-12 12-1.2-7.6-4.4-10.8-12-12 7.6-1.2 10.8-4.4 12-12Z" />
        <circle className="i-tw fill" cx="10" cy="11" r="2.2" style={tw(0, 1.6)} />
        <circle className="i-tw fill" cx="38" cy="35" r="2.6" style={tw(0.4, 1.3)} />
        <path className="i-tw" d="M37 10v5M34.5 12.5h5" style={tw(0.9, 1.8)} />
        {/* only shows while it twinkles. Delays are positive so every light starts from
            its drawn pose: the slab comes alive without a jump */}
        <path className="i-tw i-extra" d="M10 33v4M8 35h4" style={tw(0.6, 1.45)} />
      </svg>
    ),
  },
  {
    id: "leads",
    title: "Get found",
    caption: "Be found, be remembered. Show up the moment customers start searching.",
    icon: (
      <svg viewBox="0 0 48 48" aria-hidden="true" className="ic-search">
        <g className="i-pin">
          <path d="M21 27.5s-5-4.4-5-8a5 5 0 0 1 10 0c0 3.6-5 8-5 8Z" />
          <circle cx="21" cy="19.5" r="1.6" className="fill" />
        </g>
        <g className="i-lens">
          <circle cx="21" cy="21" r="12" />
          <path d="M30 30l9 9" />
        </g>
      </svg>
    ),
  },
  {
    id: "automate",
    title: "Deliver faster",
    caption: "Automate the busywork, so more business never means more chaos.",
    icon: (
      <svg viewBox="0 0 48 48" aria-hidden="true" className="ic-bolt">
        <path className="i-bolt" d="M27 7 15 26h9l-3 15 12-19h-9l3-15Z" />
        <path className="i-wind" d="M5 20h8" style={tw(0, 0.7)} />
        <path className="i-wind" d="M3 26h8" style={tw(-0.25, 0.7)} />
        <path className="i-wind" d="M7 32h6" style={tw(-0.48, 0.7)} />
      </svg>
    ),
  },
];

const CYCLE_MS = 3600;

// The route, in the 440x270 space the stage is drawn in: one leg per node, each
// ending on that node's centre. The labels sit to the right of the nodes, so
// every leg stays clear of that side.
const NODES = [
  { x: 150, y: 48 },
  { x: 236, y: 138 },
  { x: 118, y: 228 },
];
const LEGS = ["M34 48H150", "M150 48C150 118 170 138 236 138", "M236 138C236 196 118 158 118 228"];
const ROUTE = LEGS[0] + LEGS[1].slice(LEGS[1].indexOf("C")) + LEGS[2].slice(LEGS[2].indexOf("C"));
const CROWD = [[12, 26], [36, 18], [58, 30], [10, 54], [28, 76], [54, 70]];
/** Customers on the line, and how far apart they queue on the last leg. */
const DOTS = 4;
const QUEUE = 0.16;
const TRAVEL = 1.2;
// A few real client marks as a stacked "faces" preview on the proof button.
const PROOF_LOGOS = ["/clients/allied.png", "/clients/architech.png", "/clients/bukhari.png"];

export default function HeroCard() {
  const ref = useRef<HTMLElement>(null);
  const travel = useRef<((to: number, lap: boolean) => void) | null>(null);
  const last = useRef(-1);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false); // user is pointing at / focused in the card
  const [launching, setLaunching] = useState(false); // a chapter is opening out of a slab
  const [ready, setReady] = useState(false); // entrance finished: the cycle may run

  // Idle attention cycle. Held until the card has fully landed, then starts on
  // the first node, so the highlight never runs ahead during the entrance.
  useEffect(() => {
    if (!ready || paused || launching) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % STEPS.length), CYCLE_MS);
    return () => window.clearTimeout(t);
  }, [active, paused, launching, ready]);

  // The line and the customers on it. One number (0 to 1 along the route) drives
  // both, so a hover mid-way simply turns it round from where it is.
  useEffect(() => {
    const card = ref.current;
    const route = card?.querySelector<SVGPathElement>(".hc-route-lit");
    const dots = card ? [...card.querySelectorAll<SVGCircleElement>(".hc-dot")] : [];
    if (!route) return;
    const total = route.getTotalLength();
    const leg = document.createElementNS("http://www.w3.org/2000/svg", "path");
    let sum = 0;
    const stops = LEGS.map((d) => {
      leg.setAttribute("d", d);
      return (sum += leg.getTotalLength()) / total;
    });
    const at = { p: 0 };
    const draw = () => {
      route.style.strokeDashoffset = String(1 - at.p);
      const from = stops[1];
      const u = Math.max(0, (at.p - from) / (1 - from)); // progress on the last leg
      dots.forEach((dot, k) => {
        const v = Math.min(1, Math.max(0, u * (1 + QUEUE * (DOTS - 1)) - QUEUE * k));
        const p = u > 0 ? from + (1 - from) * v : at.p;
        const { x, y } = route.getPointAtLength(p * total);
        dot.setAttribute("cx", x.toFixed(1));
        dot.setAttribute("cy", y.toFixed(1));
        dot.style.visibility = k === 0 || v > 0 ? "visible" : "hidden";
      });
    };
    draw();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    travel.current = (to, lap) => {
      gsap.killTweensOf(at);
      if (lap) at.p = 0; // a new customer sets off from the crowd
      gsap.to(at, { p: stops[to], duration: reduce.matches ? 0 : TRAVEL, ease: EASE.move, onUpdate: draw, onComplete: draw });
    };
    return () => {
      gsap.killTweensOf(at);
      travel.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    travel.current?.(active, active === 0 && last.current === STEPS.length - 1 && !paused && !launching);
    last.current = active;
    // only a change of node moves the line; pausing must not restart it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, ready]);

  // Follow the story engine: when a chapter opens, light its node; resume on return.
  useEffect(() => {
    const card = ref.current;
    const hub = card?.closest<HTMLElement>("[data-story-overlay]");
    if (!card || !hub) return;
    const sync = () => {
      const open = hub.inert;
      setLaunching(open);
      if (open) {
        const focus = card.querySelector<HTMLElement>('.hc-node[data-next-step="true"]');
        const idx = STEPS.findIndex((s) => s.id === focus?.dataset.hubBubble);
        if (idx >= 0) setActive(idx);
      }
    };
    const mo = new MutationObserver(sync);
    mo.observe(hub, { attributes: true, attributeFilter: ["inert"] });
    card.querySelectorAll(".hc-node").forEach((el) =>
      mo.observe(el, { attributes: true, attributeFilter: ["data-next-step"] }),
    );
    return () => mo.disconnect();
  }, []);

  // Entrance, on the intro's cue, after the hero copy has started.
  useEffect(() => {
    const card = ref.current;
    if (!card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {}, card);
    const start = () => {
      setActive(0);
      setReady(true);
    };
    const unsubscribe = onStageReady(() => {
      ctx.add(() => {
        card.dataset.state = "live";
        if (reduce) {
          gsap.from(card, { opacity: 0, duration: 0.5, delay: 0.6, onComplete: start });
          return;
        }
        const tl = gsap.timeline({ delay: 0.4, onComplete: start });
        rise(tl, [card], 0);
        tl.from(".hc-map", { opacity: 0, duration: DUR.base, ease: EASE.out }, 0.3)
          .from(".hc-node", { opacity: 0, scale: 0.7, duration: DUR.base, ease: EASE.out, stagger: 0.12 }, 0.35)
          .from(".hc-label", { opacity: 0, x: -14, duration: DUR.base, ease: EASE.out, stagger: 0.12 }, 0.5)
          .from(".hc-foot > *", { opacity: 0, y: -10, duration: DUR.base, ease: EASE.out, stagger: 0.08 }, 0.75);
      });
    });
    return () => {
      unsubscribe();
      ctx.revert();
    };
  }, []);

  return (
    <nav
      ref={ref}
      className={`hero-card${paused ? " is-paused" : ""}${launching ? " is-launching" : ""}${ready ? "" : " is-holding"}`}
      aria-label="How SolvoLab works"
      data-state="pre"
      style={{ "--cycle": `${CYCLE_MS}ms` } as React.CSSProperties}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
      }}
    >
      <p className="hc-eyebrow">How do we do it?</p>

      <div className="hc-stage">
        <svg className="hc-map" viewBox="0 0 440 270" aria-hidden="true">
          {CROWD.map(([x, y]) => (
            <circle key={`${x}-${y}`} className="hc-crowd" cx={x} cy={y} r="6" />
          ))}
          <path className="hc-route" d={ROUTE} />
          <path className="hc-route-lit" d={ROUTE} pathLength={1} />
          {Array.from({ length: DOTS }, (_, k) => (
            <circle key={k} className="hc-dot" cx="34" cy="48" r="8" />
          ))}
        </svg>
        {STEPS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={`hc-node${i === active ? " is-active" : ""}${i < active ? " is-passed" : ""}${i === active && ready && !launching ? " is-live" : ""}`}
            style={nodeVars(i)}
            data-scene={s.id}
            data-hub-bubble={s.id}
            aria-label={`${String(i + 1).padStart(2, "0")} ${s.title}`}
            onPointerEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
          >
            <span className="hc-icon">{s.icon}</span>
          </button>
        ))}
        {STEPS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={`hc-label${i === active ? " is-active" : ""}`}
            style={nodeVars(i)}
            data-scene={s.id}
            tabIndex={-1}
            aria-hidden="true"
            onPointerEnter={() => setActive(i)}
          >
            <span className="hc-num">{String(i + 1).padStart(2, "0")}</span>
            <span className="hc-title">{s.title}</span>
          </button>
        ))}
      </div>

      <div className="hc-caption">
        <div className="hc-caption-text" aria-live="polite">
          {STEPS.map((s, i) => (
            <p key={s.id} className={i === active ? "is-active" : ""} aria-hidden={i !== active}>
              {s.caption}
            </p>
          ))}
        </div>
        <div className="hc-pips" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span key={s.id} className={i === active ? "is-active" : ""} />
          ))}
        </div>
      </div>

      <div className="hc-foot">
        <button type="button" className="hc-proof sweep" data-lean="0.6" data-scene="clients" data-hub-bubble="clients">
          <Sweep>
            <span className="hc-faces" aria-hidden="true">
              {PROOF_LOGOS.map((src) => (
                <span key={src} className="hc-face-logo">
                  <img src={src} alt="" width={24} height={24} loading="lazy" />
                </span>
              ))}
            </span>
            <span className="hc-proof-label">Who we work for</span>
          </Sweep>
        </button>
        <button type="button" className="hc-audit sweep" data-lean="0.6" data-scene="start" data-hub-bubble="start">
          <Sweep>Get free audit</Sweep>
        </button>
      </div>
    </nav>
  );
}

function nodeVars(i: number) {
  return { "--x": NODES[i].x / 440, "--y": NODES[i].y / 270 } as React.CSSProperties;
}
