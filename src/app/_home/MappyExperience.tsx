"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import "./mappy-solvo.css";
import {
  CHAPTER_META,
  CLIENT_LOGO_ITEMS,
  LEAD_CARDS,
  type LeadCardSpec,
} from "./data";
import GravityPlayground from "./GravityPlayground";
import { GetFoundLogoBand } from "./GetFoundLogos";
import { AutomateShowcase } from "./AutomateShowcase";
import { initMappyExperience } from "./engine";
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

const WEBSITE_CTA_PREFIX = "But does your ";
const WEBSITE_CTA_HIGHLIGHT = "website";
const WEBSITE_CTA_SUFFIX = " say that?";
const WEBSITE_CTA_LINE2 = WEBSITE_CTA_PREFIX + WEBSITE_CTA_HIGHLIGHT + WEBSITE_CTA_SUFFIX;

function WebsiteCtaHeadline() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [typedCount, setTypedCount] = useState(0);
  const [caretState, setCaretState] = useState<"idle" | "typing" | "blinking" | "done">("idle");

  useLayoutEffect(() => {
    let startTimer: number | undefined;
    let typeInterval: number | undefined;
    let blinkTimer: number | undefined;
    let mobileTriggered = false;

    const clearTimers = () => {
      if (startTimer !== undefined) {
        window.clearTimeout(startTimer);
        startTimer = undefined;
      }
      if (typeInterval !== undefined) {
        window.clearInterval(typeInterval);
        typeInterval = undefined;
      }
      if (blinkTimer !== undefined) {
        window.clearTimeout(blinkTimer);
        blinkTimer = undefined;
      }
    };

    const startTyping = () => {
      clearTimers();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setTypedCount(WEBSITE_CTA_LINE2.length);
        setCaretState("done");
        return;
      }
      setTypedCount(0);
      setCaretState("typing");
      startTimer = window.setTimeout(() => {
        startTimer = undefined;
        let current = 0;
        typeInterval = window.setInterval(() => {
          current += 1;
          setTypedCount(current);
          if (current >= WEBSITE_CTA_LINE2.length) {
            if (typeInterval !== undefined) {
              window.clearInterval(typeInterval);
              typeInterval = undefined;
            }
            setCaretState("blinking");
            blinkTimer = window.setTimeout(() => {
              blinkTimer = undefined;
              setCaretState("done");
            }, 1080);
          }
        }, 38);
      }, 140);
    };

    const resetTyping = () => {
      clearTimers();
      setTypedCount(0);
      setCaretState("idle");
    };

    const onActiveChange = (event: Event) => {
      const active = Boolean((event as CustomEvent<{ active: boolean }>).detail?.active);
      if (active) startTyping();
      else resetTyping();
    };

    document.addEventListener("mappy:website-cta-active", onActiveChange);

    const el = headingRef.current;
    const io = el
      ? new IntersectionObserver(
        (entries, observer) => {
          if (!document.documentElement.classList.contains("mobile-cinematic-mode") || mobileTriggered) return;
          if (entries.some((entry) => entry.isIntersecting)) {
            mobileTriggered = true;
            startTyping();
            observer.disconnect();
          }
        },
        { threshold: 0.35 }
      )
      : null;
    if (el && io) io.observe(el);

    return () => {
      clearTimers();
      document.removeEventListener("mappy:website-cta-active", onActiveChange);
      io?.disconnect();
    };
  }, []);

  const prefixTyped = WEBSITE_CTA_PREFIX.slice(0, typedCount);
  const highlightTyped = WEBSITE_CTA_HIGHLIGHT.slice(0, Math.max(0, typedCount - WEBSITE_CTA_PREFIX.length));
  const suffixTyped = WEBSITE_CTA_SUFFIX.slice(
    0,
    Math.max(0, typedCount - WEBSITE_CTA_PREFIX.length - WEBSITE_CTA_HIGHLIGHT.length)
  );

  return (
    <h2 ref={headingRef} aria-label={`You might be the better business. ${WEBSITE_CTA_LINE2}`}>
      <span>
        You might be the <span className="website-solid-highlight">better business.</span>
      </span>
      <br />
      <span className="website-type-line">
        <span className="website-type-ghost" aria-hidden="true">
          {WEBSITE_CTA_PREFIX}
          <span className="website-solid-highlight">{WEBSITE_CTA_HIGHLIGHT}</span>
          {WEBSITE_CTA_SUFFIX}
        </span>
        <span className="website-type-live" aria-hidden="true">
          {prefixTyped}
          {highlightTyped && <span className="website-solid-highlight">{highlightTyped}</span>}
          {suffixTyped}
          <span className="website-type-caret" data-state={caretState} />
        </span>
      </span>
    </h2>
  );
}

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

function LeadDeck() {
  const [selected, setSelected] = useState(0);
  const drag = useRef<{ pointer: number; x: number; y: number } | null>(null);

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
      className="lead-deck"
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
          // Distance from the front card: upcoming cards peek out behind it, deeper ones further back.
          const depth = Math.min(Math.abs(index - selected), 3);
          return (
            <article
              key={card.id}
              className="feature-card"
              data-feature-card={card.id}
              data-stack-state={stackState}
              aria-hidden={index !== selected}
              inert={index !== selected}
              style={
                {
                  "--stack-depth": depth,
                  // Passed cards lift off above the front card; upcoming ones sit underneath it.
                  zIndex: index < selected ? 16 + index : index === selected ? 15 : 15 - depth,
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

function AutomateTodoGif() {
  const [started, setStarted] = useState(false);
  const figureRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (started) return;

    const onActive = (event: Event) => {
      if ((event as CustomEvent<{ active: boolean }>).detail?.active) {
        setStarted(true);
      }
    };

    document.addEventListener("mappy:automate-intro-active", onActive);

    const el = figureRef.current;
    const io = el
      ? new IntersectionObserver(
          (entries, observer) => {
            if (!document.documentElement.classList.contains("mobile-cinematic-mode")) return;
            if (entries.some((entry) => entry.isIntersecting)) {
              setStarted(true);
              observer.disconnect();
            }
          },
          { threshold: 0.25 }
        )
      : null;
    if (el && io) io.observe(el);

    return () => {
      document.removeEventListener("mappy:automate-intro-active", onActive);
      io?.disconnect();
    };
  }, [started]);

  return (
    <figure ref={figureRef} className="automate-todo-media">
      <img
        src={started ? "/gifs/todo.gif" : "/gifs/todo-poster.png"}
        alt="Animation of a daily to-do list of routine tasks being checked off automatically"
        width={1152}
        height={566}
        loading={started ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
      />
    </figure>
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
        theme="light"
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
              <div className="story-inner">
                <div className="story-beat solvolab-copy" data-beat="solvolab-1">
                  <h1>
                    Be where your
                    <br />
                    next <span className="solvolab-hero-accent">customer</span>
                    <br />
                    is looking.
                  </h1>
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

                <nav className="solvo-flowchart-card" aria-label="SolvoLab growth process flowchart">
                  <div className="solvo-flow-head">
                    <Image src="/brand/original/mark.png" alt="" width={26} height={24} sizes="26px" priority />
                    <span>How do we do it?</span>
                  </div>

                  <div className="solvo-flow-canvas">
                    <button
                      type="button"
                      className="solvo-flow-bubble"
                      data-scene="website"
                      data-hub-bubble="website"
                      style={
                        {
                          "--tone": CHAPTER_META.website.tone,
                          "--bubble-ink": CHAPTER_META.website.bubbleInk,
                          "--bubble-bg": CHAPTER_META.website.bubbleBg ?? CHAPTER_META.website.tone,
                          "--bubble-border": CHAPTER_META.website.bubbleBorder ?? "transparent",
                        } as React.CSSProperties
                      }
                    >
                      {CHAPTER_META.website.pillLabel}
                    </button>

                    <div className="solvo-flow-connector" aria-hidden="true">
                      <svg viewBox="0 0 24 28">
                        <path d="M12 2V22M6 17L12 24L18 17" />
                      </svg>
                    </div>

                    <button
                      type="button"
                      className="solvo-flow-bubble"
                      data-scene="leads"
                      data-hub-bubble="leads"
                      style={
                        {
                          "--tone": CHAPTER_META.leads.tone,
                          "--bubble-ink": CHAPTER_META.leads.bubbleInk,
                          "--bubble-bg": CHAPTER_META.leads.bubbleBg ?? CHAPTER_META.leads.tone,
                          "--bubble-border": CHAPTER_META.leads.bubbleBorder ?? "transparent",
                        } as React.CSSProperties
                      }
                    >
                      {CHAPTER_META.leads.pillLabel}
                    </button>

                    <div className="solvo-flow-connector" aria-hidden="true">
                      <svg viewBox="0 0 24 28">
                        <path d="M12 2V22M6 17L12 24L18 17" />
                      </svg>
                    </div>

                    <button
                      type="button"
                      className="solvo-flow-bubble"
                      data-scene="automate"
                      data-hub-bubble="automate"
                      style={
                        {
                          "--tone": CHAPTER_META.automate.tone,
                          "--bubble-ink": CHAPTER_META.automate.bubbleInk,
                          "--bubble-bg": CHAPTER_META.automate.bubbleBg ?? CHAPTER_META.automate.tone,
                          "--bubble-border": CHAPTER_META.automate.bubbleBorder ?? "transparent",
                        } as React.CSSProperties
                      }
                    >
                      {CHAPTER_META.automate.pillLabel}
                    </button>

                    <div className="solvo-flow-divider" aria-hidden="true">
                      <span>Proof</span>
                    </div>

                    <button
                      type="button"
                      className="solvo-flow-bubble is-compact"
                      data-scene="clients"
                      data-hub-bubble="clients"
                      style={
                        {
                          "--tone": CHAPTER_META.clients.tone,
                          "--bubble-ink": CHAPTER_META.clients.bubbleInk,
                          "--bubble-bg": CHAPTER_META.clients.bubbleBg ?? CHAPTER_META.clients.tone,
                          "--bubble-border": CHAPTER_META.clients.bubbleBorder ?? "transparent",
                        } as React.CSSProperties
                      }
                    >
                      {CHAPTER_META.clients.pillLabel}
                    </button>
                  </div>

                  <button
                    type="button"
                    className="get-mappy-button get-mappy-button-card"
                    data-scene="start"
                    data-hub-bubble="start"
                  >
                    Get free audit
                  </button>
                </nav>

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
              <div className="story-inner">
                <div className="story-beat" data-beat="attract-a1">
                  <h2>
                    Your <span className="website-heading-accent">website speaks</span>
                    <br />
                    before you do.
                  </h2>
                </div>

                <div className="story-beat" data-beat="attract-a2">
                  <p>
                    Look different for the right reasons. We create digital experiences that reflect who you are and make
                    your business worth exploring.
                  </p>
                </div>

                <div className="story-beat" data-beat="attract-papers">
                  <figure className="website-problem-media">
                    <img
                      src="/gifs/where-the-lead-goes.gif"
                      alt="Animation showing a visitor leaving a brochure-style website and switching to a competitor"
                      width={800}
                      height={540}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </figure>
                </div>

                <div className="story-beat" data-beat="website-cta-1">
                  <WebsiteCtaHeadline />
                  <p className="website-cta-sub">
                    <span>Let us take a look</span>
                    <svg
                      className="website-cta-arrow"
                      viewBox="0 0 88 52"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M6 12C34 8 60 18 66 44"
                        stroke="currentColor"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M55 37L67 46L76 34"
                        stroke="currentColor"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </p>
                </div>

                <div className="story-beat" data-beat="website-cta-card">
                  <AuditInlineForm variant="pill" source="Homepage — Website Audit" deferUntil="website-cta" />
                </div>
              </div>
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
              <div className="story-inner">
                <div className="story-beat" data-beat="leads-intro-logos-top">
                  <GetFoundLogoBand band="top" />
                </div>

                <div className="story-beat" data-beat="leads-intro-1">
                  <h2>
                    Be found.
                    <br />
                    Be remembered.
                  </h2>
                </div>

                <div className="story-beat" data-beat="leads-intro-2">
                  <p>
                    Build recognition before <span className="leads-solid-highlight">customers</span> start looking. Make sure they{" "}
                    <span className="leads-solid-highlight">find you</span> when they do.
                  </p>
                </div>

                <div className="story-beat" data-beat="leads-intro-media">
                  <figure className="leads-intro-media">
                    <img
                      src="/gifs/search-and-phone.gif"
                      alt="Animation showing a customer searching online and seeing a recognizable brand on their phone"
                      width={1152}
                      height={566}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </figure>
                </div>

                <div className="story-beat" data-beat="leads-intro-logos-bottom">
                  <GetFoundLogoBand band="bottom" />
                </div>

                <div className="story-beat" data-beat="leads-1">
                  <h2>Show up at the right moment.</h2>
                </div>

                <div className="story-beat" data-beat="leads-cards">
                  <LeadDeck />
                </div>
              </div>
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
              <div className="story-inner">
                <div className="story-beat" data-beat="automate-1">
                  <h2>
                    Some things shouldn&apos;t need doing twice.
                    <br />
                    More business shouldn&apos;t mean more chaos.
                  </h2>
                  <p className="story-sub">
                    From everyday administrative tasks to customer enquiries and follow-ups, we find ways to get routine
                    work done without constantly involving your team.
                  </p>
                </div>

                <div className="story-beat" data-beat="automate-stage">
                  <AutomateTodoGif />
                </div>

                <div className="story-beat" data-beat="automate-showcase">
                  <AutomateShowcase />
                </div>
              </div>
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
              <div className="story-inner">
                <div className="story-beat" data-beat="clients-1">
                  <h2>Who we work for.</h2>
                </div>
                <div className="story-beat" data-beat="clients-cards">
                  <GravityPlayground />
                </div>
              </div>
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
              <div className="story-inner">
                <div className="story-beat" data-beat="start-1">
                  <h2>Ready to see where growth is leaking?</h2>
                </div>
                <div className="story-beat" data-beat="start-2">
                  <p>UK &amp; Ireland · Saudi Arabia · UAE · Pakistan — one small team from first click to internal ops.</p>
                </div>
                <div className="story-beat" data-beat="start-card">
                  <div className="price-panel legal-panel">
                    <h3>Get your free Site &amp; Workflow Audit.</h3>
                    <p>
                      Drop your work email below. We&apos;ll review your search visibility, lead handling, and
                      internal bottlenecks and send back what we&apos;d fix first — within 1 business day.
                    </p>
                    <AuditInlineForm source="Homepage — Free Audit CTA" deferUntil="start" />
                    <div className="clients-strip-row" aria-label="Clients we have grown">
                      {CLIENT_LOGO_ITEMS.map((item) => (
                        <Link key={item.slug} href={`/work/${item.slug}`} title={`${item.name} (${item.market})`}>
                          {item.logo.src ? (
                            <Image
                              src={item.logo.src}
                              alt={item.logo.alt}
                              width={96}
                              height={28}
                              sizes="96px"
                              style={{ width: "auto", height: "auto", maxHeight: 28 }}
                            />
                          ) : (
                            <span className="clients-strip-wordmark">{item.logo.text?.main}</span>
                          )}
                        </Link>
                      ))}
                    </div>
                    <div className="audit-panel-foot">
                      <span>Free, no obligation · Plain English</span>
                      <Link href="/work">See all case studies →</Link>
                    </div>
                  </div>
                </div>
                <div className="story-beat" data-beat="start-footer-cue">
                  <button
                    type="button"
                    className="start-footer-cue"
                    data-footer-open="true"
                    aria-label="Open site footer and navigation links"
                  >
                    <span>Explore links &amp; company info</span>
                    <svg viewBox="0 0 20 12" fill="none" aria-hidden="true">
                      <path
                        d="M2 2.5L10 9.5L18 2.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      <nav className="story-rail" data-rail="true" data-visible="false" aria-label="Section navigation">
        {(["website", "leads", "automate", "clients", "start"] as const).map((id) => {
          const meta = CHAPTER_META[id];
          return (
            <button
              key={id}
              type="button"
              className="story-rail-btn"
              data-scene={id}
              style={
                {
                  "--tone": meta.tone,
                  "--bubble-ink": meta.bubbleInk,
                  "--bubble-bg": meta.bubbleBg ?? meta.tone,
                  "--bubble-border": meta.bubbleBorder ?? "transparent",
                } as React.CSSProperties
              }
            >
              <span className="story-rail-label">{meta.pillLabel}</span>
            </button>
          );
        })}
      </nav>

      <div className="site-footer-layer" data-home-footer-layer>
        <div
          className="site-footer-backdrop"
          data-home-footer-backdrop
          data-footer-dismiss="true"
          aria-hidden="true"
        />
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
  );
}
