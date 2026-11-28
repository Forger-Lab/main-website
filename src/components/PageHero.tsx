import type { ReactNode } from "react";
import RevealText from "./RevealText";

/** Hero for inner pages — light-first with selective dark hero moments (#140B1E). */
export default function PageHero({
  eyebrow,
  title,
  lede,
  children,
  aside,
  variant = "light",
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: string;
  children?: ReactNode;
  aside?: ReactNode;
  variant?: "light" | "dark";
}) {
  return (
    <section className={`phero${variant === "dark" ? " is-dark" : ""}`}>
      <div className="container phero-grid">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <RevealText as="h1" immediate>{title}</RevealText>
          {lede && <p className="lede">{lede}</p>}
          {children && <div className="phero-actions">{children}</div>}
        </div>
        {aside && <div className="phero-aside">{aside}</div>}
      </div>
    </section>
  );
}
