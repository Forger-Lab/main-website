import type { MouseEventHandler, ReactNode } from "react";
import Link from "next/link";
import Liquid from "./Liquid";

type Props = {
  children: ReactNode;
  href?: string;
  type?: "button" | "submit";
  ghost?: boolean;
  /** Hover fills the button with brand-gradient "water" rising from the bottom. */
  liquid?: boolean;
  /** Show the trailing arrow (default true). */
  arrow?: boolean;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLElement>;
};

const Arrow = () => (
  <svg className="arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" />
  </svg>
);

/** Crisp button with label-roll hover. Label is duplicated visually, read once by screen readers. */
export default function Button({ children, href, type = "button", ghost, liquid, arrow = true, disabled, onClick }: Props) {
  const label = (
    <>
      {liquid && <Liquid />}
      <span className="roll" aria-hidden="true"><span>{children}</span><span>{children}</span></span>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{children}</span>
      {arrow && <Arrow />}
    </>
  );
  const cls = `btn${ghost ? " ghost" : ""}${liquid ? " btn--liquid liquid-host" : ""}`;
  if (!href) {
    return <button className={cls} type={type} disabled={disabled} onClick={onClick}>{label}</button>;
  }
  if (href.startsWith("/") && !href.startsWith("//")) {
    return <Link className={cls} href={href} onClick={onClick}>{label}</Link>;
  }
  return <a className={cls} href={href} onClick={onClick}>{label}</a>;
}
