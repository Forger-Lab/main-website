import Link from "next/link";
import type { Case } from "@/lib/cases";
import ClientLogo from "./ClientLogo";
import Flags from "./Flags";

function Thumb({ c }: { c: Case }) {
  const k = c.visual.kind;
  if (k === "dots")
    return (
      <div className="thumb dots-t" aria-hidden="true">
        {Array.from({ length: 36 }, (_, i) => <i key={i} />)}
      </div>
    );
  if (k === "curve")
    return (
      <svg className="thumb" viewBox="0 0 120 56" aria-hidden="true">
        <path d="M4,50 C30,48 48,40 66,28 S100,10 116,6" fill="none" stroke="#5E3FD1" strokeWidth="3" strokeLinecap="round" />
        <circle cx="116" cy="6" r="4.5" fill="#C92EAE" />
      </svg>
    );
  return (
    <div className="thumb steps-t" aria-hidden="true"><i className="d" /><i className="d" /><i className="n" /><i /></div>
  );
}

export default function CaseCard({ c, featured }: { c: Case; featured?: boolean }) {
  return (
    <Link href={`/work/${c.slug}`} className={`ccard glass${featured ? " featured" : ""}`}>
      <div className="ccard-top">
        <ClientLogo logo={c.logo} scale={0.85} />
        <Thumb c={c} />
      </div>
      <div className="ccard-meta">
        <Flags market={c.market} />
        <span>{c.sector}</span>
        {c.status && <span className="chip accent">{c.status}</span>}
      </div>
      <h3>{c.title}</h3>
      <div className="ccard-stat"><b>{c.stat.value}</b><span>{c.stat.label}</span></div>
      <p>{c.summary}</p>
      <span className="ccard-link">View case study <i aria-hidden="true">→</i></span>
    </Link>
  );
}
