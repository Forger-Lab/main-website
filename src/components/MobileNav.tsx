import Sweep from "./Sweep";
import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { SERVICES } from "@/lib/services";
import { AUDIT_EMAIL, LINKEDIN, WHATSAPP_URL } from "@/lib/site";
import { setupGsap } from "@/lib/gsap";
import "@/home/tokens.css";
import "@/styles/mobile-nav.css";

const noopSubscribe = () => () => {};

// The panel's leading edge (viewBox 0..100, stretched over the edge strip).
// Curved: a quadratic bulge whose middle reaches the far side of the strip.
// Straight: the control point sits on the edge, so the strip collapses to a line.
const EDGE_CURVED = "M100 0 L100 100 Q-100 50 100 0 Z";
const EDGE_STRAIGHT = "M100 0 L100 100 Q100 50 100 0 Z";
// the same bend as an open line, traced in the bright colour so it reads on dark stages
const RIM_CURVED = "M100 0 Q-100 50 100 100";
const RIM_STRAIGHT = "M100 0 Q100 50 100 100";

type NavLink = { href: string; label: string };

type Props = {
  open: boolean;
  onClose: () => void;
  links: readonly NavLink[];
  path: string;
};

/**
 * Small-screen menu: a dark panel that comes in from the right edge
 * (reference: a full-height sheet with big links, a dot on the current page,
 * and a socials row under a hairline). Rendered in a portal so the header's
 * hide-on-scroll transform can't become its containing block.
 */
export default function MobileNav({ open, onClose, links, path }: Props) {
  // false during SSR / hydration, true on the client: the portal needs the document
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<SVGPathElement>(null);
  const rimRef = useRef<SVGPathElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  // One timeline, played forward to open and reversed (a touch faster) to close:
  // the panel sweeps in with its edge bowed out, the bend relaxes into a straight
  // edge as it lands, and the links follow in a stagger.
  useEffect(() => {
    const panel = panelRef.current;
    const edge = edgeRef.current;
    const rim = rimRef.current;
    if (!mounted || !panel || !edge || !rim) return;
    const gsap = setupGsap();
    const q = gsap.utils.selector(panel);
    const ease = "power4.inOut";
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(panel, { xPercent: 100, x: () => edge.ownerSVGElement?.getBoundingClientRect().width ?? 0 }, { xPercent: 0, x: 0, duration: 0.9, ease }, 0)
      .fromTo(edge, { attr: { d: EDGE_CURVED } }, { attr: { d: EDGE_STRAIGHT }, duration: 1.05, ease }, 0)
      .fromTo(rim, { attr: { d: RIM_CURVED }, opacity: 1 }, { attr: { d: RIM_STRAIGHT }, opacity: 0, duration: 1.05, ease }, 0)
      .fromTo(q(".mnav-link"), { x: 90, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.8, ease: "power3.out", stagger: 0.055 }, 0.28)
      .fromTo(q(".mnav-eyebrow, .mnav-services li, .mnav-cta, .mnav-socials li"), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out", stagger: 0.03 }, 0.45)
      .fromTo(q(".mnav-close"), { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: 0.6, ease: "expo.out" }, 0.35);
    tlRef.current = tl;
    return () => {
      tl.kill();
      tlRef.current = null;
    };
  }, [mounted]);

  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tl.progress(open ? 1 : 0).pause();
      return;
    }
    if (open) tl.timeScale(1).play();
    else tl.timeScale(1.9).reverse();
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    const returnTo = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      returnTo?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!mounted) return null;

  const isHome = path === "/";
  const active = (href: string) => (href === "/" ? isHome : path.startsWith(href));
  const all: NavLink[] = [{ href: "/", label: "Home" }, ...links];

  return createPortal(
    <div className="mnav" data-open={open ? "true" : "false"} inert={!open}>
      <div className="mnav-scrim" onClick={onClose} aria-hidden="true" />
      <div ref={panelRef} className="mnav-panel" role="dialog" aria-modal="true" aria-label="Menu">
        <svg className="mnav-edge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="mnav-rim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#D8C4FC" />
              <stop offset="0.5" stopColor="#D8C4FC" />
              <stop offset="1" stopColor="#D8C4FC" />
            </linearGradient>
          </defs>
          <path ref={edgeRef} d={EDGE_CURVED} />
          <path ref={rimRef} className="mnav-rim" d={RIM_CURVED} />
        </svg>
        <button ref={closeRef} type="button" className="mnav-close" onClick={onClose} aria-label="Close menu">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6L18 18M18 6L6 18" />
          </svg>
        </button>

        <div className="mnav-scroll">
          <div className="mnav-body">
            <p className="mnav-eyebrow">Navigation</p>
            <nav aria-label="Mobile">
              <ul className="mnav-links">
                {all.map((n, i) => (
                  <li key={n.href} style={{ "--i": i } as CSSProperties}>
                    <a
                      href={n.href}
                      className="mnav-link"
                      aria-current={active(n.href) ? "page" : undefined}
                      data-scene={isHome && n.href === "/" ? "solvolab" : undefined} data-astro-reload={isHome && n.href === "/" ? "" : undefined}
                      onClick={onClose}
                    >
                      <span className="mnav-label">{n.label}</span>
                      <span className="mnav-dot" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <p className="mnav-eyebrow">Services</p>
            <ul className="mnav-services">
              {SERVICES.map((s) => (
                <li key={s.slug}>
                  <a href={`/services/${s.slug}`} onClick={onClose} aria-current={path === `/services/${s.slug}` ? "page" : undefined}>
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>

            <a href="/contact" className="mnav-cta sweep" onClick={onClose}>
              <Sweep>Start a conversation</Sweep>
            </a>
          </div>

          <div className="mnav-foot">
            <p className="mnav-eyebrow">Get in touch</p>
            <ul className="mnav-socials">
              <li><a href={`mailto:${AUDIT_EMAIL}`}>Email</a></li>
              <li><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
              <li><a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            </ul>
          </div>
        </div>
      </div>
    </div>,
    // outside <body>'s swapped content, so it survives page navigation with the header
    document.getElementById("mnav-root") ?? document.body,
  );
}
