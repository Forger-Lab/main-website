import { gsap } from "@/lib/gsap";
import { onStageReady } from "@/lib/stage";
import { drawOnce } from "./drawOnce";
import { INNER_WAVES, type InnerWaves } from "./innerWaves";

/** Inner page backdrops: the wave lines, and the page's dot grid waking up around the cursor. */

/** Must match the dot grid on <body> (globals.css). */
const GRID = 28;
/** Lit cells each way from the cursor. */
const REACH = 5;

/** Text on the bare background. Cards are solid, so lines may pass behind those. */
const TEXT = [
  ".phero-grid > :first-child :is(.eyebrow, h1, .lede, .phero-actions)",
  ".contact-main :is(h1, .contact-sub, .cform)",
  ".sec-head > *",
  ".step3 > *",
  ".cta-panel :is(.eyebrow, h2, p, .btn, .note)",
].join(", ");

/** Where the text next to a canvas really sits: its lines' extent, not its (often wider) element. */
function textBoxes(canvas: HTMLCanvasElement) {
  const origin = canvas.getBoundingClientRect();
  const range = document.createRange();
  return Array.from(canvas.parentElement!.querySelectorAll(TEXT), (el) => {
    range.selectNodeContents(el);
    const box = range.getBoundingClientRect();
    const rising = Number(gsap.getProperty(el, "y")); // still on its way up: measure where it lands
    return { x: box.left - origin.left, y: box.top - rising - origin.top, w: box.width, h: box.height };
  });
}

/**
 * The dots near the cursor light up. It's one small picture of lit dots, drawn once,
 * that steps from cell to cell of the grid, so moving it costs next to nothing.
 */
function dots(shell: HTMLElement) {
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!canHover || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const cells = REACH * 2 + 1;
  const density = Math.min(2, window.devicePixelRatio || 1);
  const patch = document.createElement("canvas");
  patch.className = "dot-wake";
  patch.setAttribute("aria-hidden", "true");
  patch.width = patch.height = cells * GRID * density;
  const ctx = patch.getContext("2d");
  if (!ctx) return () => {};
  ctx.scale(density, density);
  ctx.fillStyle = getComputedStyle(shell).getPropertyValue("--signal-purple");
  for (let i = 0; i < cells * cells; i++) {
    const col = i % cells;
    const row = Math.floor(i / cells);
    ctx.globalAlpha = Math.max(0, 1 - Math.hypot(col - REACH, row - REACH) / (REACH + 0.5));
    ctx.beginPath();
    ctx.arc((col + 0.5) * GRID, (row + 0.5) * GRID, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  shell.prepend(patch);

  let x = 0;
  let y = 0;
  let cell = "";
  let awake = false;
  const place = () => {
    const col = Math.floor((x + window.scrollX) / GRID) - REACH;
    const row = Math.floor((y + window.scrollY) / GRID) - REACH;
    const next = `translate(${col * GRID}px, ${row * GRID}px)`;
    if (next !== cell) patch.style.transform = cell = next;
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX;
    y = e.clientY;
    place();
    if (!awake) patch.dataset.on = "";
    awake = true;
  };
  const onScroll = () => {
    if (awake) place();
  };
  const leave = () => {
    awake = false;
    delete patch.dataset.on;
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  return () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("scroll", onScroll);
    document.documentElement.removeEventListener("pointerleave", leave);
    patch.remove();
  };
}

let undo: (() => void) | null = null;

function enter() {
  const shell = document.querySelector<HTMLElement>(".inner-shell");
  if (undo || !shell) return;
  let gone = false;
  const stops: (() => void)[] = [];
  const start = () => {
    if (gone) return;
    stops.push(dots(shell));
    shell.querySelectorAll<HTMLCanvasElement>("canvas[data-waves]").forEach((canvas) => {
      const variant = INNER_WAVES[canvas.dataset.waves as InnerWaves];
      // a light hero has no bottom edge: its lines fade out before the next section
      const fadeBottom = canvas.parentElement!.matches(".phero:not(.is-dark)");
      stops.push(drawOnce(canvas, variant, { keepClear: () => textBoxes(canvas), fadeBottom }));
    });
  };
  // text is measured, so its font has to be in
  void document.fonts.ready.then(() => {
    if (!gone) stops.push(onStageReady(start));
  });
  undo = () => {
    gone = true;
    stops.forEach((stop) => stop());
  };
}

enter();
document.addEventListener("astro:after-swap", enter);
document.addEventListener("astro:before-swap", () => {
  undo?.();
  undo = null;
});
