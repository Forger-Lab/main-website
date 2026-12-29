import { gsap } from "@/lib/gsap";
import { DUR, EASE } from "@/lib/motion";

/**
 * How things arrive on the home page: they fade in while rising a little.
 * Nothing is clipped, wiped or masked. (Inner pages: scripts/entrances.ts.)
 */
type Timeline = gsap.core.Timeline;

/** Out of sight until `rise` brings them in. */
export function hide(els: Element[]) {
  if (els.length) gsap.set(els, { opacity: 0 });
}

/** Puts risen elements straight in place. */
export function show(els: Element[]) {
  if (els.length) gsap.set(els, { y: 0, clearProps: "opacity" });
}

/** Fades elements in one after another as they rise `y` px. Returns when the last one is in. */
export function rise(tl: Timeline, els: Element[], at: number, { y = 24, each = 0.09 } = {}) {
  if (!els.length) return at;
  tl.fromTo(els, { y }, { y: 0, duration: DUR.base, ease: EASE.out, stagger: each }, at)
    // a softer curve than the move, or the fade is over before you see it
    .fromTo(els, { opacity: 0 }, { opacity: 1, duration: DUR.base * 0.75, ease: "power1.out", stagger: each, clearProps: "opacity" }, at);
  return at + DUR.base + each * (els.length - 1);
}
