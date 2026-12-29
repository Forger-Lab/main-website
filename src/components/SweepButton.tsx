"use client";
import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { gsap, setupGsap } from "@/lib/gsap";

/** Px travelled from one edge of the button to the other; the label goes further. */
const LEAN = { root: 25, label: 15, duration: 1.5, follow: "power4.out", release: "elastic.out(1, 0.3)" };
/** `offset`: % of the fill's height that parks it just outside the button. */
const FILL = { offset: 76, duration: 0.6, ease: "power2.inOut" };

/**
 * Link button with a round fill that sweeps up through it on hover or keyboard
 * focus and carries on out of the top, while the button leans toward the
 * pointer and springs back. Brings its own lean, so it opts out of
 * MagneticHover. Styles: "Nav CTA" in globals.css.
 */
export default function SweepButton({ href, children }: { href: string; children: ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const root = ref.current;
    const label = root?.querySelector<HTMLElement>(".sweep-label");
    const fill = root?.querySelector<HTMLElement>(".sweep-fill");
    if (!root || !label || !fill) return;
    setupGsap();

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const events = new AbortController();
    const { signal } = events;
    let hovered = false;
    let focused = false;
    let filled = false;
    // GSAP would read the CSS offset as px; swap it for the percentage
    gsap.set(fill, { y: 0, yPercent: FILL.offset });

    const syncFill = () => {
      const next = hovered || focused;
      if (next === filled) return;
      filled = next;
      // Fully out: enter from below. Still on its way out: turn back from there.
      const at = Number(gsap.getProperty(fill, "yPercent"));
      if (filled && Math.abs(at) >= FILL.offset) gsap.set(fill, { yPercent: FILL.offset });
      gsap.to(fill, {
        yPercent: filled ? 0 : -FILL.offset,
        duration: reduce.matches ? 0 : FILL.duration,
        ease: FILL.ease,
        overwrite: true,
      });
    };

    const lean = (x: number, y: number, ease: string) => {
      const base = { duration: LEAN.duration, ease, overwrite: true };
      gsap.to(root, { x: x * LEAN.root, y: y * LEAN.root, ...base });
      gsap.to(label, { x: x * LEAN.label, y: y * LEAN.label, ...base });
    };

    const onMouse = (type: "pointerenter" | "pointermove" | "pointerleave", fn: (e: PointerEvent) => void) =>
      root.addEventListener(type, (e) => { if (e.pointerType !== "touch") fn(e); }, { signal });

    onMouse("pointerenter", () => { hovered = true; syncFill(); });
    onMouse("pointerleave", () => {
      hovered = false;
      syncFill();
      if (!reduce.matches) lean(0, 0, LEAN.release);
    });
    onMouse("pointermove", (e) => {
      if (reduce.matches) return;
      const box = root.getBoundingClientRect();
      lean((e.clientX - box.left) / box.width - 0.5, (e.clientY - box.top) / box.height - 0.5, LEAN.follow);
    });

    root.addEventListener("focus", () => { focused = root.matches(":focus-visible"); syncFill(); }, { signal });
    root.addEventListener("blur", () => { focused = false; syncFill(); }, { signal });

    return () => {
      events.abort();
      gsap.killTweensOf([root, label, fill]);
      gsap.set([root, label, fill], { clearProps: "transform" });
    };
  }, []);

  return (
    <Link ref={ref} href={href} className="btn btn--sweep" data-magnetic="off">
      <span className="sweep-fill" aria-hidden="true" />
      <span className="sweep-label">{children}</span>
    </Link>
  );
}
