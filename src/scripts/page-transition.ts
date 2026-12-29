import { gsap } from "@/lib/gsap";
import { holdStage, markStageReady } from "@/lib/stage";

/**
 * Page transition: vertical bars close over the page left to right, the next page
 * loads and swaps in behind them, then they open toward the right.
 * Markup is in layouts/Base.astro and persists, styles are in globals.css.
 */
const CLOSE = { duration: 0.54, ease: "expo.out", stagger: { amount: 0.3, ease: "power2.in" } };
const OPEN = { duration: 0.3, ease: "power1.out", stagger: { each: 0.02, ease: "power2.in" } };
/** Seconds until the last bar is fully shut; the rest of the tween is invisible settling. */
const SHUT_AT = 0.54;
/** Longest wait for the new page's islands before opening anyway. */
const HYDRATE_LIMIT = 1500;

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
let covered: Promise<void> | null = null;

/** Only the bars on show at this breakpoint. */
const bars = () => gsap.utils.toArray<HTMLElement>(".page-bars > i").filter((bar) => bar.offsetWidth > 0);

function close(): Promise<void> {
  covered ??= new Promise((resolve) => {
    const els = bars();
    gsap.killTweensOf(els);
    // a bar still opening closes again from the side it's on
    gsap.set(els.filter((el) => !gsap.getProperty(el, "scaleX")), { transformOrigin: "left center" });
    gsap.to(els, { scaleX: 1.1, ...CLOSE });
    gsap.delayedCall(SHUT_AT, resolve);
  });
  return covered;
}

function open() {
  if (!covered) return;
  covered = null;
  const els = gsap.utils.toArray<HTMLElement>(".page-bars > i");
  gsap.killTweensOf(els);
  gsap.set(els, { transformOrigin: "right center" });
  gsap.to(els, { scaleX: 0, ...OPEN });
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

async function hydrated() {
  const limit = performance.now() + HYDRATE_LIMIT;
  while (document.querySelector("astro-island[ssr]") && performance.now() < limit) await nextFrame();
  await nextFrame(); // let the new page paint once before it shows
}

let visit = 0;

document.addEventListener("astro:before-preparation", (event) => {
  if (reduce.matches) return;
  visit++;
  const load = event.loader;
  event.loader = async () => {
    await Promise.all([load(), close()]);
  };
});

document.addEventListener("astro:before-swap", () => {
  if (covered) holdStage();
});

document.addEventListener("astro:page-load", async () => {
  if (!covered) return;
  const current = visit;
  await hydrated();
  if (current !== visit) return; // already leaving again: stay shut
  open();
  markStageReady();
});

// Back to a page the browser kept in memory after a full navigation: don't leave it covered.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) open();
});
