import type { ReactNode } from "react";

/** Contents of a `.sweep` button: the fill that rises on hover, and the label above it. Moved by scripts/sweep.ts. */
export default function Sweep({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="sweep-fill" aria-hidden="true" />
      <span className="sweep-label">{children}</span>
    </>
  );
}
