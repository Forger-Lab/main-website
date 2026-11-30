"use client";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";

type PillarIconId = "customers" | "reporting" | "ops";

type PillarItem = {
  id: PillarIconId;
  step: string;
  badge: string;
  title: string;
  subline: string;
  flow: readonly [string, string, string];
};

const PILLARS: readonly PillarItem[] = [
  {
    id: "customers",
    step: "01",
    badge: "Auto · 24/7",
    title: "Customers & Follow-Ups",
    subline: "Instant answers. Zero dropped leads.",
    flow: ["Enquiry", "Instant Reply", "Auto Follow-Up"],
  },
  {
    id: "reporting",
    step: "02",
    badge: "Live · Auto",
    title: "Reporting & Visibility",
    subline: "Clear numbers without spreadsheet chasing.",
    flow: ["Daily Data", "Live Dashboards", "Role Alerts"],
  },
  {
    id: "ops",
    step: "03",
    badge: "Custom · Fit",
    title: "Scheduling & Custom Ops",
    subline: "Workflows shaped around how your team works.",
    flow: ["Smart Booking", "CRM Sync", "Custom Ops"],
  },
];

const SCALE_MONTHS = ["Month 1", "Month 2", "Month 3"] as const;

function PillarIcon({ id }: { id: PillarIconId }) {
  switch (id) {
    case "customers":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12L15.2 13.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "reporting":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="4.5" y="4.5" width="15" height="15" rx="2.5" />
          <path d="M8.5 9.5H15.5M8.5 13H15.5M8.5 16.5H12.5" strokeLinecap="round" />
        </svg>
      );
    case "ops":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M12 4V20M4 12H20M6.4 6.4L17.6 17.6M17.6 6.4L6.4 17.6" strokeLinecap="round" />
        </svg>
      );
  }
}

export function AutomateShowcase() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useLayoutEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const onActiveChange = (event: Event) => {
      if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
      const next = Boolean((event as CustomEvent<{ active: boolean }>).detail?.active);
      if (reduced) {
        setActive(true);
        return;
      }
      if (!next) {
        setActive(false);
        return;
      }
      setActive(false);
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        setActive(true);
      });
    };

    document.addEventListener("mappy:automate-showcase-active", onActiveChange);

    let mobileTriggered = false;
    const el = rootRef.current;
    const io = el
      ? new IntersectionObserver(
        (entries, observer) => {
          if (!document.documentElement.classList.contains("mobile-cinematic-mode") || mobileTriggered) return;
          if (entries.some((entry) => entry.isIntersecting)) {
            mobileTriggered = true;
            setActive(true);
            observer.disconnect();
          }
        },
        { threshold: 0.2 }
      )
      : null;
    if (el && io) io.observe(el);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      document.removeEventListener("mappy:automate-showcase-active", onActiveChange);
      io?.disconnect();
    };
  }, []);

  return (
    <div ref={rootRef} className="automate-showcase" data-active={active ? "true" : "false"}>
      <header className="automate-showcase-head">
        <span className="automate-showcase-eyebrow">What&apos;s possible</span>
        <h2>What could work better in your business?</h2>
      </header>

      <div className="automate-bento">
        <div className="automate-pillars" aria-label="Operational capabilities we build">
          {PILLARS.map((item, idx) => (
            <article
              key={item.id}
              className="automate-tile"
              style={{ "--tile-i": idx } as CSSProperties}
            >
              <div className="automate-tile-top">
                <div className="automate-tile-left">
                  <span className="automate-tile-icon">
                    <PillarIcon id={item.id} />
                  </span>
                  <span className="automate-tile-step-num">{item.step}</span>
                </div>
                <span className="automate-tile-badge">
                  <span className="automate-tile-badge-dot" aria-hidden="true" />
                  {item.badge}
                </span>
              </div>

              <div className="automate-tile-body">
                <h3>{item.title}</h3>
                <p>{item.subline}</p>
              </div>

              <div className="automate-tile-flow" aria-hidden="true">
                {item.flow.map((step, stepIdx) => (
                  <span
                    key={step}
                    className={`automate-tile-flow-step${stepIdx === item.flow.length - 1 ? " is-accent" : ""}`}
                  >
                    {step}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        <article className="automate-noon-card">
          <div className="automate-noon-top">
            <div className="automate-noon-brand">
              <Image
                src="/clients/noon.png"
                alt="Noon Academy"
                width={94}
                height={22}
                sizes="110px"
                className="automate-noon-logo"
                draggable={false}
              />
              <span className="automate-noon-meta">Saudi Arabia · EdTech</span>
            </div>
            <Link href="/work/noon-academy" className="automate-noon-link">
              Case study →
            </Link>
          </div>

          <div className="automate-noon-copy">
            <h3>~2,000 class hours audited for Noon Academy.</h3>
            <p className="automate-noon-summary">
              We built an AI pipeline to review every recorded class, coach teachers through dashboards, and flag issues to managers automatically.
            </p>
          </div>

          <div className="automate-noon-scale">
            <div className="automate-noon-scale-hero">
              <strong>~3 months</strong>
              <span>of continuous classes analyzed</span>
            </div>

            <div className="automate-noon-months" aria-hidden="true">
              {SCALE_MONTHS.map((month, idx) => (
                <div
                  key={month}
                  className="automate-noon-month"
                  style={{ "--month-i": idx } as CSSProperties}
                >
                  <span className="automate-noon-month-track">
                    <span className="automate-noon-month-fill" />
                  </span>
                  <span className="automate-noon-month-label">{month}</span>
                </div>
              ))}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
