/**
 * Hover for every `.sweep` button: a round fill rises through it on hover or
 * keyboard focus and carries on out of the top, while the button leans toward
 * the pointer and springs back.
 *
 * Markup: <a class="sweep"><span class="sweep-fill" aria-hidden="true"></span><span class="sweep-label">…</span></a>
 * (React: <Sweep>). Colours: --sweep-fill and --sweep-ink, see "Sweep" in globals.css.
 * `data-lean="0.4"` softens the lean where neighbours are close.
 *
 * Listens on the document, so islands and page changes need no setup. The lean
 * uses CSS `translate`, which stacks with the entrances' transforms.
 */
import { gsap, setupGsap } from "@/lib/gsap";

/** Px travelled from one edge of the button to the other; the label goes further. */
const LEAN = { root: 25, label: 15, duration: 1.5, follow: "power4.out", release: "elastic.out(1, 0.3)" };
/** `offset`: % of the fill's height that parks it just outside the button. */
const FILL = { offset: 76, duration: 0.6, ease: "power2.inOut" };

setupGsap();
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
const leans = new WeakMap<HTMLElement, { x: number; y: number }>();
let hovered: HTMLElement | null = null;
let focused: HTMLElement | null = null;

const find = (target: EventTarget | null) => {
  const el = target instanceof Element ? target.closest<HTMLElement>(".sweep") : null;
  return el?.matches(":disabled") ? null : el;
};

function sync(root: HTMLElement | null) {
  const fill = root?.querySelector<HTMLElement>(".sweep-fill");
  if (!root || !fill) return;
  const filled = root === hovered || root === focused;
  if (filled === root.hasAttribute("data-swept")) return;
  root.toggleAttribute("data-swept", filled);
  // GSAP would read the parked CSS offset as px, so the first run sets it as a percentage.
  // Fully out: enter from below. Still on its way out: turn back from there.
  const at = Number(gsap.getProperty(fill, "yPercent"));
  if (filled && (!fill.style.transform || Math.abs(at) >= FILL.offset)) gsap.set(fill, { y: 0, yPercent: FILL.offset });
  gsap.to(fill, {
    yPercent: filled ? 0 : -FILL.offset,
    duration: reduce.matches ? 0 : FILL.duration,
    ease: FILL.ease,
    overwrite: true,
  });
}

function lean(root: HTMLElement, x: number, y: number, ease: string) {
  const label = root.querySelector<HTMLElement>(".sweep-label");
  const at = leans.get(root) ?? { x: 0, y: 0 };
  leans.set(root, at);
  const amount = Number(root.dataset.lean ?? 1);
  const move = (el: HTMLElement | null, px: number) => {
    if (el) el.style.translate = `${(at.x * px * amount).toFixed(2)}px ${(at.y * px * amount).toFixed(2)}px`;
  };
  gsap.to(at, {
    x,
    y,
    duration: LEAN.duration,
    ease,
    overwrite: true,
    onUpdate: () => {
      move(root, LEAN.root);
      move(label, LEAN.label);
    },
  });
}

function hover(next: HTMLElement | null) {
  if (next === hovered) return;
  const last = hovered;
  hovered = next;
  sync(last);
  sync(next);
  if (last && leans.has(last)) lean(last, 0, 0, LEAN.release);
}

document.addEventListener("pointerover", (e) => {
  if (e.pointerType !== "touch") hover(find(e.target));
});
document.documentElement.addEventListener("pointerleave", () => hover(null));
document.addEventListener("pointermove", (e) => {
  if (!hovered || e.pointerType === "touch" || reduce.matches) return;
  const box = hovered.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const edge = gsap.utils.clamp(-0.5, 0.5);
  lean(hovered, edge((e.clientX - box.left) / box.width - 0.5), edge((e.clientY - box.top) / box.height - 0.5), LEAN.follow);
}, { passive: true });

const focus = (next: HTMLElement | null) => {
  const last = focused;
  focused = next;
  if (last !== next) sync(last);
  sync(next);
};
document.addEventListener("focusin", (e) => {
  const el = find(e.target);
  focus(el?.matches(":focus-visible") ? el : null);
});
document.addEventListener("focusout", () => focus(null));
