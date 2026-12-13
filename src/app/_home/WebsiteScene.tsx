"use client";
/* eslint-disable @next/next/no-img-element -- animated GIF, served as-is */
import { useEffect, useRef, type ReactNode } from "react";
import { gsap, setupGsap, SplitText } from "@/lib/gsap";

/**
 * Website chapter, two views stacked in one stage:
 *   intro — "Your website speaks before you do." + the showcase screen
 *   cta   — "You might be the better business. But does your website say that?" + audit form
 *
 * This component owns the intro's *entrance* (played when the engine says the
 * section has arrived) and the cursor interactions. The scroll-scrubbed
 * intro → cta hand-off is a timeline the engine builds on these class names
 * (see buildWebsiteViewTl in engine.ts), so keep them in sync:
 *   .ws-copy  .ws-media-beat  .ws-cta-line  .ws-hl  .ws-cta-sub  .ws-cta-form
 */

const FIELD = 160; // px radius of the cursor ripple (hero: 170)
const LIFT = 8; // px (hero: 10)
const TILT = 6; // deg (hero: 7)

type Word = { text: string; accent?: boolean };
const TITLE: Word[][] = [
  [{ text: "Your" }, { text: "website", accent: true }],
  [{ text: "speaks", accent: true }],
  [{ text: "before" }, { text: "you" }, { text: "do." }],
];

export default function WebsiteScene({ ctaForm }: { ctaForm: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    setupGsap();
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cinematic = () => html.classList.contains("cinematic-mode") && !html.classList.contains("mobile-cinematic-mode");

    const title = el.querySelector<HTMLElement>(".ws-title")!;
    const words = Array.from(el.querySelectorAll<HTMLElement>(".ws-title .ws-wi"));
    const chars = Array.from(el.querySelectorAll<HTMLElement>(".ws-title .ws-c"));
    const lede = el.querySelector<HTMLElement>(".ws-lede")!;
    const media = el.querySelector<HTMLElement>(".ws-media")!;

    // Gradient across each accent word, painted per letter so letters can move.
    const paintGradient = () => {
      // .ws-wi is position:relative, so offsets are within the word and ignore transforms
      el.querySelectorAll<HTMLElement>(".ws-title .ws-w.is-accent .ws-wi").forEach((wi) => {
        wi.style.setProperty("--gw", `${wi.offsetWidth}px`);
        wi.querySelectorAll<HTMLElement>(".ws-c").forEach((c) => {
          c.style.setProperty("--gx", `${c.offsetLeft}px`);
        });
      });
    };
    void document.fonts.ready.then(paintGradient);

    let split: SplitText | null = null;
    let entrance: gsap.core.Timeline | null = null;
    let arrived = false;

    const setPre = () => {
      entrance?.kill();
      entrance = null;
      split?.revert();
      split = null;
      arrived = false;
      gsap.set(words, { yPercent: 115, rotationX: -75, opacity: 0, filter: "blur(10px)" });
      gsap.set(title, { "--rule": 0 });
      gsap.set(lede, { opacity: 0 });
      gsap.set(media, { autoAlpha: 0, y: 46, scale: 0.94, filter: "blur(12px)" });
    };

    const setFinal = () => {
      entrance?.kill();
      entrance = null;
      gsap.set(words, { clearProps: "transform,opacity,filter" });
      gsap.set(title, { "--rule": 1 });
      gsap.set(lede, { clearProps: "opacity" });
      gsap.set(media, { clearProps: "opacity,visibility,transform,filter" });
    };

    const play = () => {
      paintGradient();
      split = SplitText.create(lede, { type: "lines", mask: "lines" });
      gsap.set(split.lines, { yPercent: 130 });
      gsap.set(lede, { opacity: 1 });
      entrance = gsap
        .timeline({ onComplete: () => { split?.revert(); split = null; } })
        // rack focus, word by word, the way the hero heading arrives
        .to(words, {
          yPercent: 0,
          rotationX: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1.05,
          ease: "expo.out",
          stagger: 0.07,
        }, 0)
        .to(title, { "--rule": 1, duration: 0.9, ease: "power3.inOut" }, 0.45)
        .to(split.lines, { yPercent: 0, duration: 0.9, ease: "power3.out", stagger: 0.1 }, 0.5)
        .to(media, { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 1.3, ease: "expo.out" }, 0.2);
    };

    const onArrive = (e: Event) => {
      if (!cinematic() || reduce) return;
      if ((e as CustomEvent<{ instant?: boolean }>).detail?.instant) {
        arrived = true;
        setFinal();
        return;
      }
      if (arrived) return;
      arrived = true;
      play();
    };
    const onLeave = () => {
      if (cinematic() && !reduce) setPre();
    };
    document.addEventListener("mappy:website-arrive", onArrive);
    document.addEventListener("mappy:website-leave", onLeave);

    // The engine adds .cinematic-mode in its own effect (after ours), so wait a frame.
    const raf = requestAnimationFrame(() => {
      if (cinematic() && !reduce && el.closest<HTMLElement>("[data-story-overlay]")?.hidden) setPre();
    });

    // ---- cursor: letters ripple (like the hero), the screen tilts toward you
    let onMove: ((e: PointerEvent) => void) | null = null;
    if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const charY = chars.map((c) => gsap.quickTo(c, "y", { duration: 0.7, ease: "power3.out" }));
      const charR = chars.map((c) => gsap.quickTo(c, "rotation", { duration: 0.7, ease: "power3.out" }));
      gsap.set(media, { transformPerspective: 1100 });
      const tiltX = gsap.quickTo(media, "rotationX", { duration: 1.1, ease: "power3.out" });
      const tiltY = gsap.quickTo(media, "rotationY", { duration: 1.1, ease: "power3.out" });
      let resting = true;
      onMove = (e) => {
        if (!cinematic() || !arrived || el.offsetParent === null) return;
        tiltY((e.clientX / window.innerWidth - 0.5) * 9);
        tiltX(-(e.clientY / window.innerHeight - 0.5) * 6);

        const box = title.getBoundingClientRect();
        const near =
          e.clientX > box.left - FIELD && e.clientX < box.right + FIELD &&
          e.clientY > box.top - FIELD && e.clientY < box.bottom + FIELD;
        if (!near) {
          if (!resting) {
            charY.forEach((f) => f(0));
            charR.forEach((f) => f(0));
            resting = true;
          }
          return;
        }
        resting = false;
        chars.forEach((c, i) => {
          const r = c.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const d = Math.hypot(dx, dy);
          const f = Math.max(0, 1 - d / FIELD) ** 2;
          charY[i](-f * LIFT);
          charR[i](d ? (dx / d) * f * TILT : 0);
        });
      };
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    window.addEventListener("resize", paintGradient);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mappy:website-arrive", onArrive);
      document.removeEventListener("mappy:website-leave", onLeave);
      window.removeEventListener("resize", paintGradient);
      if (onMove) window.removeEventListener("pointermove", onMove);
      entrance?.kill();
      split?.revert();
      gsap.killTweensOf([...words, ...chars, title, lede, media]);
    };
  }, []);

  return (
    <div ref={root} className="story-inner ws-stage">
      {/* ---- view 1: intro ---- */}
      <div className="ws-view ws-intro">
        <div className="ws-copy">
          <div className="story-beat" data-beat="attract-a1">
            <h2 className="ws-title" aria-label="Your website speaks before you do.">
              {TITLE.map((line, li) => (
                <span key={li} className="ws-tline" aria-hidden="true">
                  {line.map((w, wi) => (
                    <span key={wi}>
                      <span className={`ws-w${w.accent ? " is-accent" : ""}`}>
                        <span className="ws-wi">
                          {Array.from(w.text).map((ch, ci) => (
                            <span key={ci} className="ws-c">{ch}</span>
                          ))}
                        </span>
                      </span>
                      {wi < line.length - 1 ? " " : null}
                    </span>
                  ))}
                </span>
              ))}
            </h2>
          </div>
          <div className="story-beat" data-beat="attract-a2">
            <p className="ws-lede">
              Look different for the right reasons. We create digital experiences that reflect who you are and make
              your business worth exploring.
            </p>
          </div>
        </div>

        <div className="story-beat ws-media-beat" data-beat="attract-papers">
          <figure className="website-problem-media ws-media">
            <img
              src="/gifs/where-the-lead-goes.gif"
              alt="Animation showing a visitor leaving a brochure-style website and switching to a competitor"
              width={800}
              height={540}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </figure>
        </div>
      </div>

      {/* ---- view 2: cta (rises in from below as you scroll) ---- */}
      <div className="ws-view ws-cta">
        <div className="story-beat" data-beat="website-cta-1">
          <h2 className="ws-cta-title" aria-label="You might be the better business. But does your website say that?">
            <span className="ws-cta-line" aria-hidden="true">You might be the</span>
            <span className="ws-cta-line" aria-hidden="true">
              <span className="ws-hl">better business.</span>
            </span>
            <span className="ws-cta-line" aria-hidden="true">
              But does your <span className="ws-hl">website</span> say that?
            </span>
          </h2>
          <p className="website-cta-sub ws-cta-sub">
            <span>Let us take a look</span>
            <svg className="website-cta-arrow" viewBox="0 0 88 52" fill="none" aria-hidden="true">
              <path d="M6 12C34 8 60 18 66 44" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M55 37L67 46L76 34" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </p>
        </div>
        <div className="story-beat ws-cta-form" data-beat="website-cta-card">
          {ctaForm}
        </div>
      </div>
    </div>
  );
}
