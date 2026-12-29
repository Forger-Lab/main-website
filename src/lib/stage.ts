/**
 * "Stage ready" cue: fired by the intro (SiteLoader) when the logo lands in the
 * nav, so page scenes can start their own entrances on that beat.
 */
const EVENT = "solvo:stage-ready";

declare global {
  interface Window {
    __solvoStageReady?: boolean;
  }
}

export function markStageReady() {
  if (window.__solvoStageReady) return;
  window.__solvoStageReady = true;
  window.dispatchEvent(new Event(EVENT));
}

/** Runs `cb` on the cue, or right away if there's no intro playing. Returns an unsubscribe. */
export function onStageReady(cb: () => void): () => void {
  if (window.__solvoStageReady || !document.querySelector(".site-loader")) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener(EVENT, handler, { once: true });
  return () => window.removeEventListener(EVENT, handler);
}
