// Immediate readiness helper — inner pages paint above-the-fold content without a blocking preloader.
declare global {
  interface Window {
    __siteReady?: boolean;
  }
}

export function markReady() {
  if (typeof window === "undefined" || window.__siteReady) return;
  window.__siteReady = true;
  window.dispatchEvent(new Event("site:ready"));
}

/** Run cb immediately once mounted on the client so hero headings never block LCP. */
export function onReady(cb: () => void): () => void {
  if (typeof window === "undefined") return () => { };
  if (!window.__siteReady) {
    window.__siteReady = true;
  }
  cb();
  return () => { };
}
