import { useEffect, type RefObject } from "react";
import { gsap, setupGsap } from "@/lib/gsap";
import { DUR, EASE } from "@/lib/motion";
import { hide, rise, show } from "./entrances";

/**
 * Shared scene intro (DESIGN.md → Motion). Every home scene's opening view uses
 * the same three pieces, and they all fade in while rising (entrances.ts):
 *
 *   <SceneTitle lines={…} />  heading split into words + letters (.sc-*)
 *   .sc-lede                  supporting copy
 *   .sc-media                 the scene's visual, tilts to the cursor
 *
 * useSceneIntro(ref, id) plays the entrance when the engine fires
 * `mappy:scene-arrive` for that scene id, and resets on `mappy:scene-leave`.
 */

export type TitleWord = { text: string; accent?: boolean };

export function SceneTitle({
  lines,
  label,
  className = "",
}: {
  lines: TitleWord[][];
  label: string;
  className?: string;
}) {
  return (
    <h2 className={`sc-title ${className}`.trim()} aria-label={label}>
      {lines.map((line, li) => (
        <span key={li} className="sc-tline" aria-hidden="true">
          {line.map((w, wi) => (
            <span key={wi}>
              <span className={`sc-w${w.accent ? " is-accent" : ""}`}>
                <span className="sc-wi">
                  {Array.from(w.text).map((ch, ci) => (
                    <span key={ci} className="sc-m">
                      <span className="sc-c">{ch}</span>
                    </span>
                  ))}
                </span>
              </span>
              {wi < line.length - 1 ? " " : null}
            </span>
          ))}
        </span>
      ))}
    </h2>
  );
}

type Options = {
  /** cursor ripple on the heading letters (hero: 170 / 10 / 7) */
  field?: number;
  lift?: number;
  tilt?: number;
  /** max media tilt in degrees around the y and x axes */
  mediaTiltY?: number;
  mediaTiltX?: number;
  /** play the entrance only on the first visit; later visits find the scene already in place */
  once?: boolean;
};

// scenes whose `once` entrance has finished; module level, so it outlives effect re-runs
const introDone = new Set<string>();

export function useSceneIntro(ref: RefObject<HTMLElement | null>, id: string, opts: Options = {}) {
  const { field = 160, lift = 8, tilt = 6, mediaTiltY = 9, mediaTiltX = 6, once = false } = opts;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setupGsap();
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cinematic = () => html.classList.contains("cinematic-mode") && !html.classList.contains("mobile-cinematic-mode");

    const title = el.querySelector<HTMLElement>(".sc-title");
    if (!title) return;
    const chars = Array.from(title.querySelectorAll<HTMLElement>(".sc-c"));
    const lines = Array.from(title.querySelectorAll<HTMLElement>(".sc-tline"));
    const lede = Array.from(el.querySelectorAll<HTMLElement>(".sc-lede")).slice(0, 1);
    const media = Array.from(el.querySelectorAll<HTMLElement>(".sc-media"));

    let entrance: gsap.core.Timeline | null = null;
    let arrived = false;
    // "the scene is fully in": the drawings and idle loops start from here, not on arrival
    const settled = () => document.dispatchEvent(new CustomEvent("mappy:scene-settled", { detail: { id } }));

    const stop = () => {
      entrance?.kill();
      entrance = null;
    };

    const setPre = () => {
      stop();
      arrived = false;
      gsap.set(title, { "--rule": 0 });
      hide([...lines, ...lede, ...media]);
    };

    const setFinal = () => {
      stop();
      gsap.set(title, { "--rule": 1 });
      show([...lines, ...lede, ...media]);
    };

    const play = () => {
      entrance = gsap.timeline({
        onComplete: () => {
          if (once) introDone.add(id);
          settled();
        },
      });
      rise(entrance, lines, 0);
      entrance.to(title, { "--rule": 1, duration: DUR.base, ease: EASE.out }, 0.45);
      rise(entrance, lede, 0.3);
      rise(entrance, media, 0.4);
    };

    const mine = (e: Event) => (e as CustomEvent<{ id?: string }>).detail?.id === id;
    const onArrive = (e: Event) => {
      if (!mine(e) || !cinematic() || reduce) return;
      if ((e as CustomEvent<{ instant?: boolean }>).detail?.instant || (once && introDone.has(id))) {
        arrived = true;
        setFinal();
        settled();
        return;
      }
      if (arrived) return;
      arrived = true;
      play();
    };
    const onLeave = (e: Event) => {
      if (!mine(e) || !cinematic() || reduce) return;
      if (once && entrance && !introDone.has(id)) {
        // left mid-entrance: finish it, so the next visit finds it in place
        introDone.add(id);
        setFinal();
        arrived = false;
        return;
      }
      if (!(once && introDone.has(id))) setPre();
      else arrived = false;
    };
    document.addEventListener("mappy:scene-arrive", onArrive);
    document.addEventListener("mappy:scene-leave", onLeave);

    // The engine adds .cinematic-mode in its own effect (after ours), so wait a frame.
    const raf = requestAnimationFrame(() => {
      if (once && introDone.has(id)) return;
      if (cinematic() && !reduce && el.closest<HTMLElement>("[data-story-overlay]")?.hidden) setPre();
    });

    // ---- cursor: letters ripple (like the hero), the visual tilts toward you
    let onMove: ((e: PointerEvent) => void) | null = null;
    if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const charY = chars.map((c) => gsap.quickTo(c, "y", { duration: 0.7, ease: "power3.out" }));
      const charR = chars.map((c) => gsap.quickTo(c, "rotation", { duration: 0.7, ease: "power3.out" }));
      if (media.length) gsap.set(media, { transformPerspective: 1100 });
      const tiltX = media.map((m) => gsap.quickTo(m, "rotationX", { duration: 1.1, ease: "power3.out" }));
      const tiltY = media.map((m) => gsap.quickTo(m, "rotationY", { duration: 1.1, ease: "power3.out" }));
      let resting = true;
      onMove = (e) => {
        if (!cinematic() || !arrived || el.offsetParent === null) return;
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        tiltY.forEach((f) => f(nx * mediaTiltY));
        tiltX.forEach((f) => f(-ny * mediaTiltX));

        const box = title.getBoundingClientRect();
        const near =
          e.clientX > box.left - field && e.clientX < box.right + field &&
          e.clientY > box.top - field && e.clientY < box.bottom + field;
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
          const f = Math.max(0, 1 - d / field) ** 2;
          charY[i](-f * lift);
          charR[i](d ? (dx / d) * f * tilt : 0);
        });
      };
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mappy:scene-arrive", onArrive);
      document.removeEventListener("mappy:scene-leave", onLeave);
      if (onMove) window.removeEventListener("pointermove", onMove);
      stop();
      gsap.killTweensOf([...chars, title, ...lines, ...lede, ...media]);
    };
  }, [ref, id, field, lift, tilt, mediaTiltY, mediaTiltX, once]);
}
