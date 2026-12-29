import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Img from "@/components/Img";
import "./showcase.css";

type PillarIconId = "customers" | "reporting" | "ops";

type PillarItem = {
  id: PillarIconId;
  title: string;
  subline: string;
  flow: readonly [string, string, string];
};

const PILLARS: readonly PillarItem[] = [
  {
    id: "customers",
    title: "Customers & Follow-Ups",
    subline: "Instant answers. Zero dropped leads.",
    flow: ["Enquiry", "Instant Reply", "Auto Follow-Up"],
  },
  {
    id: "reporting",
    title: "Reporting & Visibility",
    subline: "Clear numbers without spreadsheet chasing.",
    flow: ["Daily Data", "Live Dashboards", "Role Alerts"],
  },
  {
    id: "ops",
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

      <div className="wb-grid">
        <ul className="wb-rows" aria-label="Operational capabilities we build">
          {PILLARS.map((item) => (
            <li key={item.id} className="wb-row">
              <span className="wb-icon">
                <PillarIcon id={item.id} />
              </span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.subline}</p>
                <p className="wb-flow">
                  {item.flow.map((step) => (
                    <span key={step}>{step}</span>
                  ))}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <article className="wb-case">
          <div className="wb-top">
            <Img
              src="/clients/noon.png"
              alt="Noon Academy"
              width={102}
              height={24}
              sizes="120px"
              className="wb-logo"
              draggable={false}
            />
            <span className="wb-meta">Saudi Arabia · EdTech</span>
          </div>
          <h3>~2,000 class hours audited for Noon Academy.</h3>
          <p className="wb-summary">
            We built an AI pipeline to review every recorded class, coach teachers through dashboards, and flag issues to managers automatically.
          </p>
          <div className="wb-scale">
            <p className="wb-scale-hero">
              <strong>~3 months</strong>
              <span>of continuous classes analyzed</span>
            </p>
            <div className="wb-months" aria-hidden="true">
              {SCALE_MONTHS.map((month, idx) => (
                <div key={month} className="wb-month" style={{ "--month-i": idx } as CSSProperties}>
                  <span className="wb-track">
                    <span className="wb-fill" />
                  </span>
                  {month}
                </div>
              ))}
            </div>
          </div>
          <a href="/work/noon-academy" className="wb-link">
            See the case study
          </a>
        </article>
      </div>
    </div>
  );
}
