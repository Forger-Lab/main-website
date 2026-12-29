/**
 * "Stage ready" cue: fired by the intro (SiteLoader) as its backdrop clears, so page scenes can start
 * their own entrances on that beat.
 */
const EVENT = "solvo:stage-ready";

declare global {
  interface Window {
    __solvoStageReady?: boolean;
  }
}

/** Same key and class as the inline script in layouts/Base.astro, which skips the intro before the first paint. */
const INTRO_KEY = "solvo:intro";
const INTRO_CLASS = "intro-seen";

export const introSeen = () => document.documentElement.classList.contains(INTRO_CLASS);

export function rememberIntro() {
  try {
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    // storage is blocked: the intro plays again next time
  }
}

export function markStageReady() {
  if (window.__solvoStageReady) return;
  window.__solvoStageReady = true;
  window.dispatchEvent(new Event(EVENT));
}

/** Runs `cb` on the cue, or right away if nothing covers the page. Returns an unsubscribe. */
export function onStageReady(cb: () => void): () => void {
  if (window.__solvoStageReady || !document.querySelector(".site-loader")) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener(EVENT, handler, { once: true });
  return () => window.removeEventListener(EVENT, handler);
}
