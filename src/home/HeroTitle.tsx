import { Fragment, useEffect, useRef } from "react";
import { gsap, setupGsap } from "@/lib/gsap";
import { DUR, EASE } from "@/lib/motion";
import { onStageReady } from "@/lib/stage";
import { rise } from "./entrances";

/**
 * Hero headline as a small scene:
 *  1. As the intro clears, the lines fade in while rising (entrances.ts, like
 *     every other heading on this page).
 *  2. "customer" carries the bright colour.
 *  3. The two o's in "looking" open up as eyes and watch the cursor
 *     (blinking now and then; glancing around on their own on touch screens).
 *  4. Letters near the cursor lift and tilt toward it, like a ripple.
 *
 * It also directs the rest of the hero copy on the same timeline:
 *   heading → accent rule → subheading → chips.
 */
type Word = { text: string; accent?: boolean; eyes?: boolean };
const LINES: Word[][] = [
  [{ text: "Be" }, { text: "where" }, { text: "your" }],
  [{ text: "next" }, { text: "customer", accent: true }],
  [{ text: "is" }, { text: "looking.", eyes: true }],
];
const LABEL = "Be where your next customer is looking.";

const FIELD = 170; // px radius of the cursor ripple
const LIFT = 10; // px a letter rises right under the cursor
const TILT = 7; // deg it leans toward the cursor

export default function HeroTitle() {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const h1 = ref.current;
    if (!h1) return;

    const chars = Array.from(h1.querySelectorAll<HTMLElement>(".ht-char"));
    const lines = Array.from(h1.querySelectorAll<HTMLElement>(".ht-line"));
    const eyes = Array.from(h1.querySelectorAll<HTMLElement>(".ht-eye"));
    const pupils = eyes.map((e) => e.querySelector<HTMLElement>(".ht-pupil")!);

    const copy = h1.closest(".solvolab-copy");
    const lede = copy?.querySelector<HTMLElement>(".solvolab-lede") ?? null;
    const chips = Array.from(copy?.querySelectorAll<HTMLElement>(".solvolab-chip") ?? []);

    setupGsap();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const cleanups: (() => void)[] = [];
    const ctx = gsap.context(() => {}, h1);
    let eyeTravel = 0;
    let eyeX = 0;
    let eyeY = 0;
    let cancelled = false;

    // ---- Measurements (where the o's counters are) -------
    const measure = () => {
      if (eyes.length) {
        const cs = getComputedStyle(h1);
        const canvas = document.createElement("canvas").getContext("2d");
        if (!canvas) return;
        canvas.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const m = canvas.measureText("o");
        const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
        const charH = eyes[0].offsetHeight;
        const baseline = (charH - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
        const cx = (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
        const cy = baseline - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
        h1.style.setProperty("--eye-x", `${cx}px`);
        h1.style.setProperty("--eye-y", `${cy}px`);
        eyeX = cx;
        eyeY = cy;
        h1.style.setProperty("--pupil", `${inkW * 0.27}px`);
        eyeTravel = inkW * 0.115;
      }
    };
    const ro = new ResizeObserver(measure);
    ro.observe(h1);
    cleanups.push(() => ro.disconnect());

    // ---- Act: entrance ---------------------------------------------------
    const start = () => {
      measure();
      ctx.add(() => {
        if (reduce) {
          gsap.set(pupils, { scale: 1 });
          h1.dataset.state = "live";
          gsap
            .timeline()
            .fromTo(chars, { opacity: 0 }, { opacity: 1, duration: 0.6 })
            .fromTo(lede, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.3)
            .fromTo(chips, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.55);
          return;
        }

        gsap.set(h1, { "--rule": 0 });
        h1.dataset.state = "live";
        // Chips have a CSS transform transition (hover); park it so it doesn't fight the tween.
        gsap.set(chips, { transition: "none" });

        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(chips, { clearProps: "transition,transform" });
            goLive();
          },
        });
        const landed = rise(tl, lines, 0);
        tl.to(h1, { "--rule": 1, duration: DUR.base, ease: EASE.out }, 0.45);

        // Eyes open: a slow first blink, then the pupils appear.
        if (eyes.length) {
          tl.addLabel("eyes", landed)
            .to(eyes, { scaleY: 0.12, duration: 0.12, ease: EASE.leave, transformOrigin: "50% 62%" }, "eyes")
            .set(pupils, { scale: 1 }, "eyes+=0.12")
            .to(eyes, { scaleY: 1, duration: DUR.quick, ease: EASE.out }, "eyes+=0.12");
        }

        if (lede) rise(tl, [lede], 0.3);
        rise(tl, chips, 0.45, { y: 14, each: 0.05 });
      });
    };

    // ---- Act: live interaction ------------------------------------------
    const goLive = () => {
      ctx.add(() => {
        gsap.set(chars, { clearProps: "filter" });

        const pupilX = pupils.map((p) => gsap.quickTo(p, "x", { duration: 0.5, ease: "power3.out" }));
        const pupilY = pupils.map((p) => gsap.quickTo(p, "y", { duration: 0.5, ease: "power3.out" }));
        const lookAt = (x: number, y: number) => {
          eyes.forEach((eye, i) => {
            const r = eye.getBoundingClientRect();
            const dx = x - (r.left + eyeX);
            const dy = y - (r.top + eyeY);
            const d = Math.hypot(dx, dy) || 1;
            const reach = eyeTravel * Math.min(1, d / 220);
            pupilX[i]((dx / d) * reach);
            pupilY[i]((dy / d) * reach);
          });
        };

        // Blink every few seconds.
        const blink = () => {
          if (cancelled) return;
          gsap
            .timeline()
            .to(eyes, { scaleY: 0.1, duration: 0.09, ease: "power2.in", transformOrigin: "50% 62%" })
            .to(eyes, { scaleY: 1, duration: 0.22, ease: "power2.out" });
          gsap.delayedCall(gsap.utils.random(2.6, 5.5), blink);
        };
        if (eyes.length) gsap.delayedCall(gsap.utils.random(2, 3.5), blink);

        if (!finePointer) {
          // No cursor to follow: let the eyes glance around on their own.
          const wander = () => {
            if (cancelled) return;
            const a = gsap.utils.random(0, Math.PI * 2);
            const r = eyeTravel * gsap.utils.random(0.3, 1);
            pupils.forEach((p) =>
              gsap.to(p, { x: Math.cos(a) * r, y: Math.sin(a) * r, duration: 0.45, ease: "power3.out" }),
            );
            gsap.delayedCall(gsap.utils.random(1.4, 3), wander);
          };
          gsap.delayedCall(1, wander);
          return;
        }

        const charY = chars.map((c) => gsap.quickTo(c, "y", { duration: 0.7, ease: "power3.out" }));
        const charR = chars.map((c) => gsap.quickTo(c, "rotation", { duration: 0.7, ease: "power3.out" }));
        let resting = true;

        const onMove = (e: PointerEvent) => {
          lookAt(e.clientX, e.clientY);

          const box = h1.getBoundingClientRect();
          const near =
            e.clientX > box.left - FIELD &&
            e.clientX < box.right + FIELD &&
            e.clientY > box.top - FIELD &&
            e.clientY < box.bottom + FIELD;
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
        cleanups.push(() => window.removeEventListener("pointermove", onMove));
      });
    };

    // Wait for the intro's cue and for Sansation to be ready (measurements need it).
    const unsubscribe = onStageReady(() => {
      document.fonts.ready.then(() => {
        if (!cancelled) start();
      });
    });

    return () => {
      cancelled = true;
      unsubscribe();
      cleanups.forEach((f) => f());
      ctx.revert();
      gsap.killTweensOf([...lines, ...chars, ...pupils, ...chips, lede, h1]);
      h1.dataset.state = "pre";
    };
  }, []);

  return (
    <h1 ref={ref} className="hero-title" aria-label={LABEL} data-state="pre">
      {LINES.map((line, li) => (
        <span className="ht-line" key={li}>
          {line.map((w, wi) => (
            <Fragment key={wi}>
              <span className={`ht-word${w.accent ? " ht-accent" : ""}`} aria-hidden="true">
                {[...w.text].map((c, ci) => {
                  const eye = w.eyes && c === "o";
                  return (
                    <span key={ci} className="ht-m">
                      <span className={`ht-char${eye ? " ht-eye" : ""}`}>
                        {c}
                        {eye && <span className="ht-pupil" />}
                      </span>
                    </span>
                  );
                })}
              </span>
              {wi < line.length - 1 && " "}
            </Fragment>
          ))}
        </span>
      ))}
    </h1>
  );
}
