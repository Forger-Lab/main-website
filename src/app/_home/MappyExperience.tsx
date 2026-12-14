"use client";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import HeroTitle from "./HeroTitle";
import HeroWaves from "./HeroWaves";
import SectionWaves from "./SectionWaves";
import WebsiteScene from "./WebsiteScene";
import LeadsScene from "./LeadsScene";
import { AUTOMATE_WAVES, CLIENTS_WAVES, LEADS_WAVES, START_WAVES, WEBSITE_WAVES } from "./waves";
import HeroCard from "./HeroCard";
import "./tokens.css";
import "./mappy-solvo.css";
import {
  CHAPTER_META,
  LEAD_CARDS,
  type LeadCardSpec,
} from "./data";
import ClientsScene from "./ClientsScene";
import StartScene from "./StartScene";
import AutomateScene from "./AutomateScene";
import { initMappyExperience } from "./engine";
import { setupGsap } from "@/lib/gsap";
import { CASES, MARKETS } from "@/lib/cases";
import { SERVICES } from "@/lib/services";
import {
  AUDIT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
  LINKEDIN,
  WHATSAPP_URL,
} from "@/lib/site";
import SuccessCheck from "@/components/SuccessCheck";
import TurnstileWidget, { type TurnstileWidgetHandle } from "@/components/TurnstileWidget";

function LeadShotPreview({ card }: { card: LeadCardSpec }) {
  const pillsByVariant: Record<LeadCardSpec["variant"], { label: string; href?: string }[]> = {
    seo: [
      { label: "Google & AI Search", href: "/services/seo" },
      { label: "Multi-Region SEO", href: "/services/seo" },
      { label: "Organic Inbound Leads", href: "/services/seo" },
    ],
    marketing: [
      { label: "ArchiTech · $9K+ Tuition", href: "/work/architech-institute" },
      { label: "Disegno · $1.4K+ Sales (90d)", href: "/work/disegno" },
      { label: "Paid Social & Search ROI", href: "/services/social-media" },
    ],
    social: [
      { label: "Bukhari Foods · UAE Social Live", href: "/work/bukhari-foods" },
      { label: "ACET & ArchiTech · Built From Zero", href: "/work" },
      { label: "Organic Content & Brand Warm-Up", href: "/services/social-media" },
    ],
  };
  const pills = pillsByVariant[card.variant];

  return (
    <figure className="feature-shot">
      <div className="lead-shot-left">
        <div className="lead-shot-avatar is-service-badge">
          {card.variant === "seo" ? (
            <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <circle cx="21" cy="21" r="12.5" fill="#FFFFFF" stroke="#5E3FD1" strokeWidth="2.8" />
              <path
                d="M14.5 25L18.5 21L21.5 23.2L26.8 17"
                stroke="#10B981"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M23.5 16.8H27V20.3"
                stroke="#10B981"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M30.5 30.5L39 39"
                stroke="#1A1328"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              <path
                d="M37 6C37 9.6 39.4 12 43 12C39.4 12 37 14.4 37 18C37 14.4 34.6 12 31 12C34.6 12 37 9.6 37 6Z"
                fill="#C92EAE"
              />
            </svg>
          ) : card.variant === "marketing" ? (
            <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <path
                d="M12 20.5V27.5C12 28.6 12.9 29.5 14 29.5H17.5L28.5 35.2C29.8 35.9 31.4 34.9 31.4 33.4V14.6C31.4 13.1 29.8 12.1 28.5 12.8L17.5 18.5H14C12.9 18.5 12 19.4 12 20.5Z"
                fill="#FFFFFF"
                stroke="#5E3FD1"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path
                d="M15.5 29.5L17.4 36.8C17.7 37.9 18.7 38.6 19.8 38.4C20.9 38.1 21.6 37 21.3 35.9L19.6 29.5"
                stroke="#1A1328"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M35.5 19.5C37.4 21.2 38.4 23 38.4 24.2C38.4 25.4 37.4 27.1 35.5 28.7"
                stroke="#C92EAE"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d="M39.2 15.8C42.1 18.4 43.5 21.2 43.5 24.1C43.5 27 42.1 29.7 39.2 32.3"
                stroke="#C92EAE"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M16.5 12.5L19.8 9.2L22.5 11.2L26.5 6.8"
                stroke="#10B981"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M23.6 6.6H26.7V9.7"
                stroke="#10B981"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect x="8.5" y="10.5" width="27" height="27" rx="6" fill="#FFFFFF" stroke="#5E3FD1" strokeWidth="2.6" />
              <circle cx="15.5" cy="17.5" r="2.5" fill="#1A1328" />
              <path d="M20.5 17.5H29.5" stroke="#1A1328" strokeWidth="2.4" strokeLinecap="round" />
              <rect x="13" y="23" width="18" height="6.5" rx="2.5" fill="#EDE7F9" stroke="#5E3FD1" strokeWidth="1.6" />
              <path d="M13 33.5H24" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M27.5 33.5H31" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="36.5" cy="12.5" r="6.5" fill="#C92EAE" />
              <path
                d="M36.5 15.3C36.5 15.3 33.4 13.3 33.4 11.4C33.4 10.4 34.2 9.7 35.1 9.7C35.7 9.7 36.2 10 36.5 10.5C36.8 10 37.3 9.7 37.9 9.7C38.8 9.7 39.6 10.4 39.6 11.4C39.6 13.3 36.5 15.3 36.5 15.3Z"
                fill="#FFFFFF"
              />
            </svg>
          )}
        </div>
        <div className="lead-shot-meta">
          <span className="lead-shot-stage">{card.stage}</span>
          <strong className="lead-shot-metric">{card.metric}</strong>
          <span className="lead-shot-client">
            {card.metricLabel} · {card.client}
          </span>
        </div>
      </div>
      <div className="lead-shot-pillflow">
        {pills.map((pill, idx) => {
          const className = `lead-shot-pill${idx === pills.length - 1 ? " is-accent" : ""}`;
          return pill.href ? (
            <Link key={pill.label} href={pill.href} className={className}>
              <span>{pill.label}</span>
              <svg
                className="lead-shot-pill-arrow"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3.5 8H12.5M8.5 4L12.5 8L8.5 12"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          ) : (
            <span key={pill.label} className={className}>
              {pill.label}
            </span>
          );
        })}
      </div>
    </figure>
  );
}

// The pile: each card lands a little askew, like a real throw. The top card stays
// nearly straight (readable); cards underneath sit higher and more rotated so
// their edges peek out from under it.
const PILE_REST = [
  { r: -1.1, x: -4 },
  { r: 1.5, x: 6 },
  { r: -0.8, x: -3 },
];

function pilePose(i: number, top: number) {
  const rest = PILE_REST[i % PILE_REST.length];
  const d = top - i;
  if (d === 0) return { x: rest.x * 0.4, y: 0, rotation: rest.r * 0.6, scale: 1, autoAlpha: 1 };
  return { x: rest.x * 1.5, y: -12 * d, rotation: rest.r * 2.2, scale: 1 - 0.035 * d, autoAlpha: d > 3 ? 0 : 1 };
}

/** Off the table: where a card is thrown from / lifted away to (alternating sides). */
function airPose(i: number, deckWidth: number) {
  const side = i % 2 === 1 ? 1 : -1;
  return { x: side * (deckWidth * 0.9 + 90), y: -window.innerHeight * 0.42, rotation: side * 26, scale: 1.16 };
}

/**
 * Lead deck motion: scrolling forward throws the next card onto the pile (it flies
 * in spinning, drops onto the table with a little squash and skid, and the pile
 * underneath jolts from the impact); scrolling back lifts the top card off and
 * away. Reacts to every index change (scroll, arrows, keys, swipe). Reduced
 * motion keeps the plain CSS stack.
 */
function usePileMotion(selected: number) {
  const deckRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLElement | null)[]>([]);
  const shownRef = useRef<number | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [motion, setMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotion(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useLayoutEffect(() => {
    const deck = deckRef.current;
    const cards = cardsRef.current.filter((c): c is HTMLElement => !!c);
    if (!deck || !cards.length) return;
    const gsap = setupGsap();
    if (!motion) {
      tlRef.current?.kill();
      gsap.set(cards, { clearProps: "transform,opacity,visibility" });
      shownRef.current = null;
      return;
    }
    const prev = shownRef.current;
    shownRef.current = selected;
    tlRef.current?.progress(1).kill();
    if (prev === null || prev === selected) {
      cards.forEach((el, i) => gsap.set(el, i > selected ? { ...airPose(i, deck.offsetWidth), autoAlpha: 0 } : pilePose(i, selected)));
      return;
    }
    const width = deck.offsetWidth;
    const tl = gsap.timeline();
    tlRef.current = tl;

    if (selected > prev) {
      // throw each new card in turn (a quick flurry if several are skipped)
      for (let k = prev + 1; k <= selected; k++) {
        const at = (k - prev - 1) * 0.2;
        const card = cards[k];
        const land = pilePose(k, k);
        tl.set(card, { ...airPose(k, width), autoAlpha: 1 }, at)
          .to(card, { x: land.x, y: land.y, rotation: land.rotation, duration: 0.72, ease: "expo.out" }, at)
          // falls onto the table, squashes a touch, settles
          .to(card, { scale: 0.975, duration: 0.24, ease: "power2.in" }, at)
          .to(card, { scale: 1, duration: 0.4, ease: "back.out(3)" }, at + 0.24);
        // impact: the card it lands on is knocked down a hair, then the pile settles back
        const under = cards[k - 1];
        if (under) tl.to(under, { y: "+=6", rotation: `+=${k % 2 ? 1.2 : -1.2}`, duration: 0.09, ease: "power1.out" }, at + 0.2);
        for (let j = 0; j < k; j++) {
          tl.to(cards[j], { ...pilePose(j, k), duration: 0.55, ease: "power3.out" }, at + (j === k - 1 ? 0.29 : 0.24));
        }
      }
    } else {
      // lift the top card(s) off and away; the pile rises back under them
      for (let k = prev; k > selected; k--) {
        const at = (prev - k) * 0.16;
        const card = cards[k];
        const rest = pilePose(k, k);
        const air = airPose(k, width);
        tl.to(card, { y: -28, scale: 1.05, rotation: rest.rotation - Math.sign(air.rotation) * 2.5, duration: 0.2, ease: "power2.out" }, at)
          .to(card, { x: air.x, y: air.y, rotation: air.rotation, scale: air.scale, duration: 0.5, ease: "power3.in" }, at + 0.18)
          .set(card, { autoAlpha: 0 }, at + 0.68);
        for (let j = 0; j < k; j++) {
          tl.to(cards[j], { ...pilePose(j, k - 1), duration: 0.5, ease: "power3.out" }, at + 0.22);
        }
      }
    }
  }, [selected, motion]);

  useEffect(() => () => void tlRef.current?.kill(), []);

  return { deckRef, cardsRef, motion };
}

function LeadDeck() {
  const [selected, setSelected] = useState(0);
  const drag = useRef<{ pointer: number; x: number; y: number } | null>(null);
  const { deckRef, cardsRef, motion } = usePileMotion(selected);

  useEffect(() => {
    const onLeadIndex = (event: Event) => {
      const idx = (event as CustomEvent<{ index: number }>).detail?.index;
      if (typeof idx === "number" && idx >= 0 && idx < LEAD_CARDS.length) {
        setSelected(idx);
      }
    };
    document.addEventListener("mappy:lead-index", onLeadIndex);
    return () => document.removeEventListener("mappy:lead-index", onLeadIndex);
  }, []);

  const move = (by: number) => {
    const next = Math.max(0, Math.min(LEAD_CARDS.length - 1, selected + by));
    if (next === selected) return;
    setSelected(next);
    document.dispatchEvent(new CustomEvent("mappy:lead-request", { detail: { index: next } }));
  };

  const finishDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointer !== event.pointerId) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    drag.current = null;
    event.currentTarget.style.removeProperty("--drag-offset");
    delete event.currentTarget.dataset.dragging;
    if (event.type === "pointerup" && Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy)) {
      move(dx < 0 ? 1 : -1);
    }
  };

  return (
    <div
      ref={deckRef}
      className="lead-deck"
      data-motion={motion ? "throw" : undefined}
      role="region"
      aria-roledescription="carousel"
      aria-label="Get Found growth channels"
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        event.stopPropagation();
        move(event.key === "ArrowRight" ? 1 : -1);
      }}
    >
      <div
        className="lead-deck-track"
        id="lead-deck-cards"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.pointerType !== "touch") return;
          if (event.target instanceof Element && event.target.closest("a, button")) return;
          drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
        }}
        onPointerMove={(event) => {
          if (drag.current?.pointer !== event.pointerId) return;
          const dx = event.clientX - drag.current.x;
          const dy = event.clientY - drag.current.y;
          if (Math.abs(dx) <= 10 || Math.abs(dx) <= Math.abs(dy)) return;
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          event.currentTarget.dataset.dragging = "";
          event.currentTarget.style.setProperty("--drag-offset", `${Math.max(-28, Math.min(28, dx * 0.2))}px`);
        }}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
      >
        {LEAD_CARDS.map((card, index) => {
          const stackState = index < selected ? "past" : index === selected ? "active" : "future";
          const depth = Math.min(Math.max(selected - index, 0), 3);
          return (
            <article
              key={card.id}
              ref={(el) => {
                cardsRef.current[index] = el;
              }}
              className="feature-card"
              data-feature-card={card.id}
              data-stack-state={stackState}
              aria-hidden={index !== selected}
              inert={index !== selected}
              style={
                {
                  "--stack-depth": depth,
                  zIndex: index < selected ? index + 1 : index === selected ? 15 : 20,
                } as React.CSSProperties
              }
            >
              <h3>{card.title}</h3>
              <p>{card.description}</p>
              <LeadShotPreview card={card} />
            </article>
          );
        })}
      </div>
      <div className="lead-deck-controls">
        <button
          type="button"
          className="lead-deck-nav"
          aria-label="Previous channel"
          disabled={selected === 0}
          onClick={() => move(-1)}
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M10 3.5L5.5 8L10 12.5"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <span role="status" aria-atomic="true">
          {selected + 1} of {LEAD_CARDS.length}
        </span>
        <button
          type="button"
          className="lead-deck-nav"
          aria-label="Next channel"
          disabled={selected === LEAD_CARDS.length - 1}
          onClick={() => move(1)}
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M6 3.5L10.5 8L6 12.5"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

function AuditInlineForm({
  variant = "default",
  source = "Homepage — Free Audit CTA",
  deferUntil,
}: {
  variant?: "default" | "pill";
  source?: string;
  deferUntil?: "website-cta" | "start";
}) {
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileEnabled, setTurnstileEnabled] = useState(!deferUntil);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileWidgetHandle | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const pillClass = variant === "pill" ? " is-pill" : "";

  useEffect(() => {
    if (!deferUntil || turnstileEnabled) return;

    const enable = () => setTurnstileEnabled(true);

    const onWebsiteCta = (event: Event) => {
      if ((event as CustomEvent<{ active: boolean }>).detail?.active) enable();
    };
    const onSceneChange = (event: Event) => {
      if ((event as CustomEvent<{ id: string }>).detail?.id === "start") enable();
    };

    if (deferUntil === "website-cta") {
      document.addEventListener("mappy:website-cta-active", onWebsiteCta);
    } else {
      document.addEventListener("mappy:scenechange", onSceneChange);
    }

    const el = wrapRef.current;
    const io = el
      ? new IntersectionObserver(
          (entries, observer) => {
            if (!document.documentElement.classList.contains("mobile-cinematic-mode")) return;
            if (entries.some((entry) => entry.isIntersecting)) {
              enable();
              observer.disconnect();
            }
          },
          { rootMargin: "200px 0px" }
        )
      : null;
    if (el && io) io.observe(el);

    return () => {
      document.removeEventListener("mappy:website-cta-active", onWebsiteCta);
      document.removeEventListener("mappy:scenechange", onSceneChange);
      io?.disconnect();
    };
  }, [deferUntil, turnstileEnabled]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const cleaned = email.trim();
    if (!cleaned) return;

    if (!turnstileToken) {
      setError("Please complete the security check below before submitting.");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-turnstile-token": turnstileToken,
        },
        body: JSON.stringify({
          formType: "inline-audit",
          sourcePage: source,
          email: cleaned,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setSubmitting(false);
        setTurnstileToken("");
        turnstileRef.current?.reset();
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }

      setSubmitting(false);
      setSubmitted(true);
      setEmail("");
      setTurnstileToken("");
    } catch {
      setSubmitting(false);
      setTurnstileToken("");
      turnstileRef.current?.reset();
      setError("Network error while sending your request. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div className={`audit-inline-done${pillClass}`} role="status" aria-live="polite">
        <SuccessCheck size={34} />
        <p>Keep an eye out for our email!!</p>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className={`audit-inline-wrap${pillClass}`}>
      <form className={`audit-inline-form${pillClass}`} onSubmit={onSubmit}>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          aria-label="Work email for free audit"
          className="audit-inline-input"
          disabled={submitting}
          value={email}
          onFocus={() => setTurnstileEnabled(true)}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="audit-inline-submit" disabled={submitting}>
          {submitting ? "Sending…" : "Get your free audit"}
        </button>
      </form>
      <TurnstileWidget
        ref={turnstileRef}
        enabled={turnstileEnabled}
        className={`audit-inline-turnstile${pillClass}`}
        theme="dark"
        appearance={variant === "pill" ? "interaction-only" : "always"}
        action={variant === "pill" ? "home_website_audit" : "home_start_audit"}
        onVerify={(token) => {
          setTurnstileToken(token);
          setError(null);
        }}
        onExpire={() => {
          setTurnstileToken("");
        }}
        onError={() => {
          setTurnstileToken("");
          setError("Security check failed to load or verify. Please refresh and try again.");
        }}
      />
      {error ? (
        <p className="audit-inline-error" role="alert">
          {error} Or email{" "}
          <a href={`mailto:${AUDIT_EMAIL}`}>{AUDIT_EMAIL}</a>.
        </p>
      ) : null}
    </div>
  );
}

/** Section rail chapters: names as the hero card writes them, and each
 *  chapter's colour (its stage tone, brightened where the stage is dark). */
// Binder index tabs: each tab wears its section's stage colour; --sr-edge is
// the stripe that keeps the two dark stages (website, start) apart.
const RAIL_CHAPTERS = [
  { id: "website", label: "Websites that stand out", tab: "#140B1E", edge: "#F062C0" },
  { id: "leads", label: "Get found", tab: "#C92EAE", edge: "#FFB3E6" },
  { id: "automate", label: "Deliver faster", tab: "#5E3FD1", edge: "#B9A8FF" },
  { id: "clients", label: "Who we work for", tab: "#8D00BA", edge: "#E0A6FF" },
  { id: "start", label: "Get your free audit", tab: "#140B1E", edge: "#F40096" },
] as const;

export default function MappyExperience() {
  useLayoutEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
    const teardown = initMappyExperience();
    return () => {
      teardown();
    };
  }, []);

  return (
    <div className="mappy-solvo-root">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <main id="main-content" tabIndex={-1}>
        <div className="map-experience" id="map-tour">
          <div className="map-viewport">
            <div className="canvas-grid" aria-hidden="true" />

            {/* Chapter 1: Meet SolvoLab (Default Process Hub) */}
            <div
              id="solvolab"
              className="story-overlay"
              data-story-overlay="solvolab"
              tabIndex={-1}
              style={
                {
                  "--tone": CHAPTER_META.solvolab.tone,
                  "--reading-tone": CHAPTER_META.solvolab.tone,
                  "--tone-ink": CHAPTER_META.solvolab.toneInk,
                } as React.CSSProperties
              }
            >
              <HeroWaves />
              <div className="story-inner">
                <div className="story-beat solvolab-copy" data-beat="solvolab-1">
                  <HeroTitle />
                  <div className="solvolab-lede-group">
                    <p className="solvolab-lede">
                      From reaching your next customer to simplifying{" "}
                      <span className="solvolab-lede-highlight">everyday operations</span>, we help your business do{" "}
                      <span className="solvolab-lede-highlight">more with less</span>.
                    </p>
                    <div className="solvolab-chips" aria-label="Core capabilities">
                      <div className="solvolab-chips-row">
                        {[
                          { id: "seo", label: "SEO", href: "/services/seo" },
                          { id: "digital-marketing", label: "Digital Marketing", href: "/services/social-media" },
                          { id: "social-media", label: "Social Media", href: "/services/social-media" },
                        ].map((chip) => (
                          <Link key={chip.id} href={chip.href} className="solvolab-chip" data-chip={chip.id}>
                            {chip.label}
                          </Link>
                        ))}
                      </div>
                      <div className="solvolab-chips-row">
                        {[
                          { id: "crm", label: "CRM", href: "/services/ai-automation" },
                          { id: "autonomous-agents", label: "Autonomous Agents", href: "/services/ai-automation" },
                        ].map((chip) => (
                          <Link key={chip.id} href={chip.href} className="solvolab-chip" data-chip={chip.id}>
                            {chip.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <HeroCard />

                <button
                  type="button"
                  className="solvolab-scroll-cue"
                  data-scene="website"
                  data-scroll-next="true"
                  aria-label="Scroll to explore SolvoLab"
                >
                  <span>Scroll</span>
                  <svg viewBox="0 0 56 30" aria-hidden="true">
                    <path d="M6 6L28 24L50 6" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Chapter 2: Websites That Stand Out */}
            <div
              id="website"
              className="story-overlay"
              data-story-overlay="website"
              tabIndex={-1}
              style={
                {
                  "--tone": CHAPTER_META.website.tone,
                  "--reading-tone": CHAPTER_META.website.tone,
                  "--tone-ink": CHAPTER_META.website.toneInk,
                } as React.CSSProperties
              }
            >
              <SectionWaves variant={WEBSITE_WAVES} />
              <WebsiteScene
                ctaForm={<AuditInlineForm variant="pill" source="Homepage — Website Audit" deferUntil="website-cta" />}
              />
            </div>

            {/* Chapter 3: Automate Lead Quality */}
            <div
              id="leads"
              className="story-overlay"
              data-story-overlay="leads"
              tabIndex={-1}
              style={
                {
                  "--tone": CHAPTER_META.leads.tone,
                  "--reading-tone": CHAPTER_META.leads.tone,
                  "--tone-ink": CHAPTER_META.leads.toneInk,
                } as React.CSSProperties
              }
            >
              <SectionWaves variant={LEADS_WAVES} />
              <LeadsScene deck={<LeadDeck />} />
            </div>

            {/* Chapter 4: Automate Internal Business Work (Auto-Flowing Flowchart) */}
            <div
              id="automate"
              className="story-overlay"
              data-story-overlay="automate"
              tabIndex={-1}
              style={
                {
                  "--tone": CHAPTER_META.automate.tone,
                  "--reading-tone": CHAPTER_META.automate.tone,
                  "--tone-ink": CHAPTER_META.automate.toneInk,
                } as React.CSSProperties
              }
            >
              <SectionWaves variant={AUTOMATE_WAVES} />
              <AutomateScene />
            </div>

            {/* Chapter 5: Who We Work For (Matter.js Physics Cards) */}
            <div
              id="clients"
              className="story-overlay"
              data-story-overlay="clients"
              tabIndex={-1}
              style={
                {
                  "--tone": CHAPTER_META.clients.tone,
                  "--reading-tone": CHAPTER_META.clients.tone,
                  "--tone-ink": CHAPTER_META.clients.toneInk,
                } as React.CSSProperties
              }
            >
              <SectionWaves variant={CLIENTS_WAVES} />
              <ClientsScene />
            </div>

            {/* Chapter 6: Final CTA — Get Your Free Audit */}
            <div
              id="start"
              className="story-overlay"
              data-story-overlay="start"
              tabIndex={-1}
              style={
                {
                  "--tone": CHAPTER_META.start.tone,
                  "--reading-tone": CHAPTER_META.start.tone,
                  "--tone-ink": CHAPTER_META.start.toneInk,
                } as React.CSSProperties
              }
            >
              <SectionWaves variant={START_WAVES} />
              <StartScene form={<AuditInlineForm source="Homepage — Free Audit CTA" deferUntil="start" />} />
            </div>

          </div>
        </div>
      </main>

      {/* Section rail: binder index tabs (DESIGN.md → Section rail). Each tab
          peeks from the right edge in its section's stage colour; the current
          one sticks out with its number; hover slides a tab out to its name.
          The engine sets aria-current and data-visible. */}
      <nav className="story-rail" data-rail="true" data-visible="false" aria-label="Section navigation">
          <ol className="sr-list">
            {RAIL_CHAPTERS.map(({ id, label, tab, edge }, i) => (
              <li key={id} style={{ "--i": i } as React.CSSProperties}>
                <button
                  type="button"
                  className="story-rail-btn"
                  data-scene={id}
                  aria-label={`${String(i + 1).padStart(2, "0")} ${label}`}
                  style={{ "--sr-tab": tab, "--sr-edge": edge } as React.CSSProperties}
                >
                  <span className="sr-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <span className="sr-name" aria-hidden="true">{label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

      <div className="site-footer-layer" data-home-footer-layer>
        <div
          className="site-footer-backdrop"
          data-home-footer-backdrop
          data-footer-dismiss="true"
          aria-hidden="true"
        />
        {/* the sheet carries the bend: a strip on the footer's top edge that
            bulges up as it rises and flattens as it lands (engine.ts) */}
        <div className="site-footer-sheet" data-home-footer-sheet>
          <svg className="site-footer-bend" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path data-home-footer-bend d="M0 100 Q50 -100 100 100 Z" />
          </svg>
        <footer className="site-footer" data-home-footer aria-label="Site footer">
          <button
            type="button"
            className="site-footer-handle"
            data-footer-dismiss="true"
            aria-label="Close footer and return to previous slide"
          >
            <span className="site-footer-handle-bar" aria-hidden="true" />
            <span className="site-footer-handle-label">
              <svg viewBox="0 0 16 10" fill="none" aria-hidden="true">
                <path
                  d="M2 2L8 8L14 2"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Back to slide
            </span>
          </button>

          <div className="site-footer-inner">
            <div className="site-footer-grid">
              <div className="site-footer-brand">
                <Link className="site-footer-logo" href="/" data-scene="solvolab" aria-label="SolvoLab home">
                  <Image src="/brand/original/mark.png" alt="" width={32} height={29} sizes="32px" />
                  <span className="site-footer-wordmark">SOLVOLAB</span>
                </Link>
                <p className="site-footer-tagline">
                  Reliable systems for business growth — websites, search, paid acquisition, CRM, and AI automation under one roof.
                </p>
                <Link className="site-footer-cta" href="/contact">
                  <span>Start a conversation</span>
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M3.5 8H12.5M8.5 4L12.5 8L8.5 12"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
                <ul className="site-footer-contact">
                  <li>
                    <a href={`mailto:${AUDIT_EMAIL}`}>{AUDIT_EMAIL}</a>
                  </li>
                  <li>
                    <a href={`tel:${CONTACT_PHONE_TEL}`}>{CONTACT_PHONE_DISPLAY}</a>
                  </li>
                </ul>
              </div>

              <nav className="site-footer-col" aria-label="Services">
                <p className="site-footer-heading">Services</p>
                <ul>
                  {SERVICES.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`}>{s.name}</Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/services" className="site-footer-more">
                      All services →
                    </Link>
                  </li>
                </ul>
              </nav>

              <nav className="site-footer-col" aria-label="Case studies">
                <p className="site-footer-heading">Case Studies</p>
                <ul>
                  {CASES.slice(0, 5).map((c) => (
                    <li key={c.slug}>
                      <Link href={`/work/${c.slug}`}>{c.name.replace(" (ACET)", "")}</Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/work" className="site-footer-more">
                      All case studies →
                    </Link>
                  </li>
                </ul>
              </nav>

              <nav className="site-footer-col" aria-label="Company">
                <p className="site-footer-heading">Company</p>
                <ul>
                  <li>
                    <Link href="/about">About</Link>
                  </li>
                  <li>
                    <Link href="/process">How We Work</Link>
                  </li>
                  <li>
                    <Link href="/process#faq">FAQ</Link>
                  </li>
                  <li>
                    <Link href="/contact">Contact</Link>
                  </li>
                  <li>
                    <Link href="/" data-scene="solvolab">
                      Back to top
                    </Link>
                  </li>
                </ul>
              </nav>

              <div className="site-footer-col site-footer-markets-col">
                <p className="site-footer-heading">Markets</p>
                <ul className="site-footer-markets">
                  {MARKETS.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
                <p className="site-footer-heading site-footer-subheading">Connect</p>
                <ul className="site-footer-social">
                  <li>
                    <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                      LinkedIn <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                  <li>
                    <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                      WhatsApp <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="site-footer-bottom">
              <span>© 2026 SolvoLab. All rights reserved.</span>
              <span className="site-footer-legal">
                <Link href="/privacy">Privacy Policy</Link>
                <Link href="/terms">Terms of Use</Link>
              </span>
            </div>
          </div>
        </footer>
        </div>
      </div>
    </div>
  );
}
