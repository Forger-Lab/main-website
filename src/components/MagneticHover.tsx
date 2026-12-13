"use client";
import { useEffect } from "react";

/**
 * Site-wide magnetic hover: small links and buttons lean gently toward the
 * cursor while it's over them, then ease back when it leaves.
 *
 * Uses the CSS `translate` property (not `transform`) so it stacks with any
 * existing transform-based hover/active styles instead of overriding them.
 *
 * Opt an element out with data-magnetic="off"; opt a non-link in with data-magnetic.
 */
const TARGETS = "a, button, [data-magnetic]";
const EXCLUDE = '[data-magnetic="off"], .dropdown a, .mmenu a, .skip-link, .physics-stage *';
const MAX_W = 320; // bigger things (cards, panels) stay put
const MAX_H = 100;
const PULL_X = 10; // max px of travel
const PULL_Y = 6;
const FOLLOW = 0.16; // per-frame easing toward the target (lower = softer)

type State = { x: number; y: number; tx: number; ty: number };

export default function MagneticHover() {
  useEffect(() => {
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!canHover.matches || reduce.matches) return;

    const states = new Map<HTMLElement, State>();
    let active: HTMLElement | null = null;
    let raf = 0;

    const tick = () => {
      raf = 0;
      for (const [el, s] of states) {
        s.x += (s.tx - s.x) * FOLLOW;
        s.y += (s.ty - s.y) * FOLLOW;
        const settled = Math.abs(s.tx - s.x) < 0.05 && Math.abs(s.ty - s.y) < 0.05;
        if (settled && s.tx === 0 && s.ty === 0) {
          el.style.translate = "";
          states.delete(el);
          continue;
        }
        el.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
      }
      if (states.size) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const release = (el: HTMLElement) => {
      const s = states.get(el);
      if (s) {
        s.tx = 0;
        s.ty = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const hit = (e.target as Element | null)?.closest<HTMLElement>(TARGETS) ?? null;
      const el = hit && !hit.matches(EXCLUDE) ? hit : null;

      if (el !== active) {
        if (active) release(active);
        active = el;
      }
      if (!el) return kick();

      // Measure without our own offset so the pull doesn't feed back on itself.
      const s = states.get(el) ?? { x: 0, y: 0, tx: 0, ty: 0 };
      const r = el.getBoundingClientRect();
      const w = r.width;
      const h = r.height;
      if (w > MAX_W || h > MAX_H) {
        active = null;
        return;
      }
      const cx = r.left - s.x + w / 2;
      const cy = r.top - s.y + h / 2;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (w / 2)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (h / 2)));
      s.tx = nx * Math.min(PULL_X, w * 0.12);
      s.ty = ny * Math.min(PULL_Y, h * 0.18);
      states.set(el, s);
      kick();
    };

    const onLeaveWindow = () => {
      if (active) release(active);
      active = null;
      kick();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeaveWindow);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeaveWindow);
      cancelAnimationFrame(raf);
      for (const el of states.keys()) el.style.translate = "";
    };
  }, []);

  return null;
}
