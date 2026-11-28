import type { ReactNode } from "react";
import type { Market } from "@/lib/cases";

/* Small hand-drawn SVG flags (emoji flags render as plain letters on Windows). Always paired with an
   accessible name + tooltip, so screen readers and hover still get the market name. */
const SHAPES: Record<string, ReactNode> = {
  pk: (<><rect width="30" height="20" fill="#01411C" /><rect width="7.5" height="20" fill="#fff" /><circle cx="18.6" cy="10" r="5" fill="#fff" /><circle cx="20.3" cy="9" r="4.3" fill="#01411C" /><path d="M22.6 5.4l.55 1.7h1.8l-1.45 1.05.55 1.7-1.45-1.05-1.45 1.05.55-1.7-1.45-1.05h1.8z" fill="#fff" /></>),
  sa: (<><rect width="30" height="20" fill="#006C35" /><rect x="6" y="5" width="18" height="2.2" rx="1.1" fill="#fff" /><rect x="9" y="8.6" width="12" height="1.8" rx=".9" fill="#fff" /><rect x="7" y="14" width="16" height="1.3" rx=".65" fill="#fff" /><rect x="20" y="13.4" width="3.5" height="2.5" rx=".6" fill="#fff" /></>),
  ae: (<><rect width="30" height="20" fill="#fff" /><rect width="30" height="6.67" fill="#00732F" /><rect y="13.33" width="30" height="6.67" fill="#000" /><rect width="7.5" height="20" fill="#E4002B" /></>),
  gb: (<><rect width="30" height="20" fill="#012169" /><path d="M0 0L30 20M30 0L0 20" stroke="#fff" strokeWidth="4" /><path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" strokeWidth="1.5" /><rect y="7.2" width="30" height="5.6" fill="#fff" /><rect x="12.2" width="5.6" height="20" fill="#fff" /><rect y="8.6" width="30" height="2.8" fill="#C8102E" /><rect x="13.6" width="2.8" height="20" fill="#C8102E" /></>),
  ie: (<><rect width="30" height="20" fill="#fff" /><rect width="10" height="20" fill="#169B62" /><rect x="20" width="10" height="20" fill="#FF883E" /></>),
};

const CODES: Record<Market, string[]> = {
  "Pakistan": ["pk"],
  "Saudi Arabia": ["sa"],
  "UAE": ["ae"],
  "UK & Ireland": ["gb", "ie"],
};

const NAMES: Record<Market, string> = {
  "Pakistan": "Pakistan",
  "Saudi Arabia": "Saudi Arabia",
  "UAE": "United Arab Emirates",
  "UK & Ireland": "United Kingdom and Ireland",
};

export default function Flags({ market, size = 18 }: { market: Market; size?: number }) {
  return (
    <span className="flags" role="img" aria-label={NAMES[market]} title={NAMES[market]}>
      {CODES[market].map((c) => (
        <svg key={c} className="flag" width={Math.round(size * 1.5)} height={size} viewBox="0 0 30 20" aria-hidden="true">{SHAPES[c]}</svg>
      ))}
    </span>
  );
}
