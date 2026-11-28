import Link from "next/link";
import { SERVICES } from "@/lib/services";
import { CASES, MARKETS } from "@/lib/cases";
import { AUDIT_EMAIL, LINKEDIN } from "@/lib/site";
import Button from "./Button";
import BrandLogo from "./BrandLogo";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link className="logo" href="/" aria-label="SolvoLab home">
              <BrandLogo />
            </Link>
            <p>Reliable systems for business growth — strategy, technology, AI, and execution under one roof.</p>
            <Button href="/contact">Start a conversation</Button>
            <ul className="foot-contact">
              <li><a href={`mailto:${AUDIT_EMAIL}`}>{AUDIT_EMAIL}</a></li>
              <li><a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn <i aria-hidden="true">↗</i></a></li>
            </ul>
          </div>

          <nav className="foot-col" aria-label="Services">
            <p className="foot-heading">Services</p>
            <ul>
              {SERVICES.map((s) => (<li key={s.slug}><Link href={`/services/${s.slug}`}>{s.name}</Link></li>))}
              <li><Link href="/services">All services</Link></li>
            </ul>
          </nav>

          <nav className="foot-col" aria-label="Case studies">
            <p className="foot-heading">Case studies</p>
            <ul>
              {CASES.slice(0, 5).map((c) => (<li key={c.slug}><Link href={`/work/${c.slug}`}>{c.name.replace(" (ACET)", "")}</Link></li>))}
              <li><Link href="/work">All case studies</Link></li>
            </ul>
          </nav>

          <nav className="foot-col" aria-label="Company">
            <p className="foot-heading">Company</p>
            <ul>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/process">How we work</Link></li>
              <li><Link href="/process#faq">FAQ</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </nav>

          <div className="foot-col">
            <p className="foot-heading">Markets we serve</p>
            <ul className="foot-markets">
              {MARKETS.map((m) => (<li key={m}>{m}</li>))}
            </ul>
          </div>
        </div>

        <div className="foot-bottom">
          <span>© 2026 SolvoLab. All rights reserved.</span>
          <span className="foot-legal">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
