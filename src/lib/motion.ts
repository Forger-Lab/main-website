/** The site's motion vocabulary. New animations use these, not one-off eases and durations. */
export const EASE = {
  /** things arriving or settling */
  out: "expo.out",
  /** things travelling from one place to another */
  move: "power3.inOut",
  /** things leaving */
  leave: "power2.in",
  /** things following the cursor */
  follow: "power3.out",
} as const;

export const DUR = { quick: 0.35, base: 0.8, slow: 1.3 } as const;
