"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { onStageReady } from "@/lib/stage";
import Liquid from "@/components/Liquid";

/**
 * Hero "How do we do it?" card: three isometric slabs, one per chapter.
 *
 * - Idle: attention cycles through the slabs (lift + glow + label + caption).
 *   Hovering/focusing a slab takes over; leaving resumes the cycle.
 * - Scroll: each slab carries data-hub-bubble, so the story engine measures it
 *   and opens that chapter out of the slab. When a chapter opens (the hub goes
 *   inert) the matching slab lights up and waits, hidden, for the card to land.
 */
type Step = {
  id: "website" | "leads" | "automate";
  title: string;
  caption: string;
  /** face gradient (light → mid → deep) and glow, so each slab has its own colour */
  tone: [string, string, string];
  glow: string;
  icon: React.ReactNode;
};

/** per-part timing for the icon loops: delay and duration in seconds */
const tw = (delay: number, dur: number) => ({ "--d": `${delay}s`, "--t": `${dur}s` }) as React.CSSProperties;

const STEPS: Step[] = [
  {
    id: "website",
    title: "Websites that stand out",
    caption: "Your website speaks before you do. The layer customers see first.",
    tone: ["#F8A6DD", "#F062C0", "#E0129B"], // pink
    glow: "rgba(240, 98, 192, 0.55)",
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
    tone: ["#BDB4FF", "#7C6BFF", "#5E3FD1"], // violet-blue
    glow: "rgba(124, 107, 255, 0.55)",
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
    tone: ["#E6B8FF", "#B66BF2", "#8D00BA"], // orchid
    glow: "rgba(182, 107, 242, 0.55)",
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
// A few real client marks as a stacked "faces" preview on the proof button.
const PROOF_LOGOS = ["/clients/allied.png", "/clients/architech.png", "/clients/bukhari.png"];

export default function HeroCard() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false); // user is pointing at / focused in the card
  const [launching, setLaunching] = useState(false); // a chapter is opening out of a slab
  const [ready, setReady] = useState(false); // entrance finished: the cycle may run

  // Idle attention cycle. Held until the card has fully landed, then starts on
  // the first slab, so the highlight never runs ahead during the entrance.
  useEffect(() => {
    if (!ready || paused || launching) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % STEPS.length), CYCLE_MS);
    return () => window.clearTimeout(t);
  }, [active, paused, launching, ready]);

  // Follow the story engine: when a chapter opens, light its slab; resume on return.
  useEffect(() => {
    const card = ref.current;
    const hub = card?.closest<HTMLElement>("[data-story-overlay]");
    if (!card || !hub) return;
    const sync = () => {
      const open = hub.inert;
      setLaunching(open);
      if (open) {
        // the slab the open chapter came out of (and lands back on), else the next step
        const focus =
          card.querySelector<HTMLElement>(".hc-slab[data-launched]") ??
          card.querySelector<HTMLElement>('.hc-slab[data-next-step="true"]');
        const idx = STEPS.findIndex((s) => s.id === focus?.dataset.hubBubble);
        if (idx >= 0) setActive(idx);
      }
    };
    const mo = new MutationObserver(sync);
    mo.observe(hub, { attributes: true, attributeFilter: ["inert"] });
    card.querySelectorAll(".hc-slab").forEach((el) =>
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
        gsap
          .timeline({ delay: 1.05, onComplete: start })
          .from(card, { opacity: 0, y: 34, duration: 0.9, ease: "expo.out" })
          .from(".hc-slot", { opacity: 0, y: -46, duration: 0.9, ease: "back.out(1.6)", stagger: 0.12 }, 0.25)
          .from(".hc-label", { opacity: 0, x: 14, duration: 0.6, ease: "power3.out", stagger: 0.12 }, 0.5)
          .from(".hc-foot > *", { opacity: 0, y: 10, duration: 0.5, ease: "power3.out", stagger: 0.08 }, 0.8);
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

      <div
        className="hc-stage"
        style={{ "--a": active, "--glow": STEPS[active].glow } as React.CSSProperties}
      >
        <div className="hc-glow" aria-hidden="true" />
        {STEPS.map((s, i) => (
          <div key={s.id} className="hc-slot" style={toneVars(s, i)}>
            <button
              type="button"
              className={`hc-slab${i === active ? " is-active" : ""}${i === active && ready && !launching ? " is-live" : ""}`}
              data-scene={s.id}
              data-hub-bubble={s.id}
              aria-label={`${String(i + 1).padStart(2, "0")} ${s.title}`}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              <span className="hc-face">
                <span className="hc-icon">{s.icon}</span>
              </span>
            </button>
          </div>
        ))}
        {STEPS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={`hc-label${i === active ? " is-active" : ""}`}
            style={toneVars(s, i)}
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
        <div className="hc-pips" aria-hidden="true" style={{ "--pip": STEPS[active].tone[1] } as React.CSSProperties}>
          {STEPS.map((s, i) => (
            <span key={s.id} className={i === active ? "is-active" : ""} />
          ))}
        </div>
      </div>

      <div className="hc-foot">
        <button type="button" className="hc-proof" data-scene="clients" data-hub-bubble="clients">
          <span className="hc-faces" aria-hidden="true">
            {PROOF_LOGOS.map((src) => (
              <span key={src} className="hc-face-logo">
                {/* eslint-disable-next-line @next/next/no-img-element -- tiny decorative logos */}
                <img src={src} alt="" width={24} height={24} loading="lazy" />
              </span>
            ))}
          </span>
          <span className="hc-proof-label">Who we work for</span>
        </button>
        <button type="button" className="hc-audit liquid-host" data-scene="start" data-hub-bubble="start">
          <Liquid />
          <span className="hc-audit-label">Get free audit</span>
        </button>
      </div>
    </nav>
  );
}

function toneVars(s: Step, i: number) {
  return { "--i": i, "--c1": s.tone[0], "--c2": s.tone[1], "--c3": s.tone[2], "--g": s.glow } as React.CSSProperties;
}
