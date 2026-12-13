"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Button from "./Button";
import BrandLogo from "./BrandLogo";
import Liquid from "./Liquid";
import { SERVICES } from "@/lib/services";

const NAV = [
  { href: "/services", label: "Services", menu: true },
  { href: "/work", label: "Case Studies" },
  { href: "/about", label: "About" },
  { href: "/process", label: "How We Work" },
  { href: "/contact", label: "Contact" },
];

function ServiceIcon({ slug }: { slug: string }) {
  switch (slug) {
    case "web-development":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="M3 9H21M9 13.5L7 15.5L9 17.5M15 13.5L17 15.5L15 17.5M12.8 13L11.2 18" />
        </svg>
      );
    case "seo":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20L16.2 16.2" />
        </svg>
      );
    case "social-media":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="M8.6 13.5L15.4 17.5M15.4 6.5L8.6 10.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="5" cy="12" r="2.5" />
          <circle cx="12" cy="6" r="2.5" />
          <circle cx="19" cy="12" r="2.5" />
          <circle cx="12" cy="18" r="2.5" />
          <path d="M7.1 10.4L10 7.6M14 7.6L16.9 10.4M7.1 13.6L10 16.4M14 16.4L16.9 13.6" />
        </svg>
      );
  }
}

export default function Header() {
  const path = usePathname();
  const [hide, setHide] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < last - 4 || y <= 200) setHide(false);
      else if (y > last + 4) setHide(true);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className={`header${hide && !open ? " hide" : ""}`}>
      <div className="container">
        <div className="bar glass">
          <Link className="logo" href="/" aria-label="SolvoLab home" data-scene={path === "/" ? "solvolab" : undefined}>
            <BrandLogo />
          </Link>
          <nav aria-label="Primary">
            {NAV.map((n) => (
              <div className={`nav-item${n.menu ? " has-menu" : ""}`} key={n.href}>
                <Link href={n.href} className={active(n.href) ? "on" : ""}>{n.label}{n.menu && <i aria-hidden="true">▾</i>}</Link>
                {n.menu && (
                  <div className="dropdown">
                    {SERVICES.map((s) => (
                      <Link key={s.slug} href={`/services/${s.slug}`} className="liquid-host">
                        <span className="dd-ico" aria-hidden="true">
                          <Liquid />
                          <ServiceIcon slug={s.slug} />
                        </span>
                        <span><b>{s.name}</b><small>{s.eyebrow}</small></span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
          <div className="bar-cta"><Button href="/contact" liquid arrow={false}>Start a conversation</Button></div>
          <button className={`burger${open ? " open" : ""}`} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}><i /><i /></button>
        </div>
      </div>
      <div className={`mmenu${open ? " open" : ""}`} aria-hidden={!open}>
        <nav aria-label="Mobile">
          {[{ href: "/", label: "Home" }, ...NAV, ...SERVICES.map((s) => ({ href: `/services/${s.slug}`, label: s.name, sub: true }))].map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={"sub" in n ? "sub" : ""}
              data-scene={path === "/" && n.href === "/" ? "solvolab" : undefined}
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
            >
              {n.label}
            </Link>
          ))}
          <Button href="/contact" arrow={false} onClick={() => setOpen(false)}>Start a conversation</Button>
        </nav>
      </div>
    </header>
  );
}
