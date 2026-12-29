"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { gsap, setupGsap } from "@/lib/gsap";

// Sticky hover: inside RANGE px of a chip it clings to the cursor (PULL of the
// offset, up to MAX px) and swells a little; let go and it springs back.
const STICK_RANGE = 56;
const STICK_PULL = 0.42;
const STICK_MAX = 22;

type PlatformId =
  | "google"
  | "chatgpt"
  | "gemini"
  | "instagram"
  | "facebook"
  | "tiktok"
  | "pinterest"
  | "youtube"
  | "linkedin";

type PlatformSpec = {
  id: PlatformId;
  name: string;
  slot: string;
  index: number;
};

const TOP_PLATFORMS: readonly PlatformSpec[] = [
  { id: "google", name: "Google", slot: "top-1", index: 0 },
  { id: "chatgpt", name: "ChatGPT", slot: "top-2", index: 1 },
  { id: "gemini", name: "Gemini", slot: "top-3", index: 2 },
  { id: "instagram", name: "Instagram", slot: "top-4", index: 3 },
];

const BOTTOM_PLATFORMS: readonly PlatformSpec[] = [
  { id: "facebook", name: "Facebook", slot: "bot-1", index: 4 },
  { id: "tiktok", name: "TikTok", slot: "bot-2", index: 5 },
  { id: "pinterest", name: "Pinterest", slot: "bot-3", index: 6 },
  { id: "youtube", name: "YouTube", slot: "bot-4", index: 7 },
  { id: "linkedin", name: "LinkedIn", slot: "bot-5", index: 8 },
];

const ALL_PLATFORM_IDS: readonly PlatformId[] = [
  ...TOP_PLATFORMS.map((item) => item.id),
  ...BOTTOM_PLATFORMS.map((item) => item.id),
];

const eventDelayCache = new WeakMap<Event, Partial<Record<PlatformId, number>>>();

function buildRandomDelays(
  ids: readonly PlatformId[],
  startMs: number,
  stepMs: number,
  jitterMs: number
): Partial<Record<PlatformId, number>> {
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  const delays: Partial<Record<PlatformId, number>> = {};
  order.forEach((id, pos) => {
    const jitter = (Math.random() * 2 - 1) * jitterMs;
    delays[id] = Math.max(startMs, Math.round(startMs + pos * stepMs + jitter));
  });
  return delays;
}

function PlatformIcon({ id }: { id: PlatformId }) {
  switch (id) {
    case "google":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
          />
        </svg>
      );

    case "chatgpt":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#111111"
            d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9A5.98 5.98 0 0 0 13.26 24a6.06 6.06 0 0 0 5.77-4.21 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.75-7.07zm-9.02 12.61a4.47 4.47 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.79.79 0 0 0 .39-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.06v5.58a4.5 4.5 0 0 1-4.49 4.49zM3.6 18.3a4.47 4.47 0 0 1-.54-3.01l.14.09 4.78 2.76a.77.77 0 0 0 .78 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06L9.74 19.95a4.5 4.5 0 0 1-6.14-1.65zM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0l-4.83-2.79A4.5 4.5 0 0 1 2.34 7.9zm16.6 3.86L13.1 8.36l2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.49 4.49 0 0 1-.68 8.1v-5.67a.79.79 0 0 0-.4-.66zm2.01-3.02l-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66zM8.31 12.86l-2.02-1.16a.08.08 0 0 1-.04-.06V6.07a4.5 4.5 0 0 1 7.38-3.45l-.14.08L8.7 5.46a.79.79 0 0 0-.39.68zm1.1-2.37l2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5z"
          />
        </svg>
      );

    case "gemini":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <linearGradient id="mappy-gemini-grad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4E82EE" />
              <stop offset="52%" stopColor="#9B72CB" />
              <stop offset="100%" stopColor="#D96570" />
            </linearGradient>
          </defs>
          <path
            fill="url(#mappy-gemini-grad)"
            d="M12 1C12 7.08 16.92 12 23 12C16.92 12 12 16.92 12 23C12 16.92 7.08 12 1 12C7.08 12 12 7.08 12 1Z"
          />
        </svg>
      );

    case "instagram":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <radialGradient id="mappy-ig-grad" cx="30%" cy="107%" r="150%">
              <stop offset="0%" stopColor="#FEDA75" />
              <stop offset="25%" stopColor="#FA7E1E" />
              <stop offset="55%" stopColor="#D62976" />
              <stop offset="80%" stopColor="#962FBF" />
              <stop offset="100%" stopColor="#4F5BD5" />
            </radialGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#mappy-ig-grad)" />
          <rect x="5.5" y="5.5" width="13" height="13" rx="3.8" fill="none" stroke="#FFFFFF" strokeWidth="1.75" />
          <circle cx="12" cy="12" r="3.2" fill="none" stroke="#FFFFFF" strokeWidth="1.75" />
          <circle cx="16.2" cy="7.8" r="1.1" fill="#FFFFFF" />
        </svg>
      );

    case "facebook":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#1877F2" />
          <path
            fill="#FFFFFF"
            d="M15.4 15.2l.48-3.14h-3.01v-2.04c0-.86.42-1.7 1.77-1.7H16V5.65s-1.24-.21-2.43-.21c-2.48 0-4.1 1.5-4.1 4.22v2.4H6.72v3.14h2.75V22.8a11.1 11.1 0 0 0 3.4 0v-7.6h2.53z"
          />
        </svg>
      );

    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#25F4EE"
            d="M15.6 2h-3.1v13.1a2.65 2.65 0 1 1-1.9-2.54V9.36a5.85 5.85 0 1 0 5 5.79V8.42a7.5 7.5 0 0 0 4.4 1.43V6.74A4.44 4.44 0 0 1 15.6 2z"
            transform="translate(-0.8 -0.4)"
          />
          <path
            fill="#FE2C55"
            d="M15.6 2h-3.1v13.1a2.65 2.65 0 1 1-1.9-2.54V9.36a5.85 5.85 0 1 0 5 5.79V8.42a7.5 7.5 0 0 0 4.4 1.43V6.74A4.44 4.44 0 0 1 15.6 2z"
            transform="translate(0.8 0.5)"
          />
          <path
            fill="#111111"
            d="M15.6 2h-3.1v13.1a2.65 2.65 0 1 1-1.9-2.54V9.36a5.85 5.85 0 1 0 5 5.79V8.42a7.5 7.5 0 0 0 4.4 1.43V6.74A4.44 4.44 0 0 1 15.6 2z"
          />
        </svg>
      );

    case "pinterest":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#E60023" />
          <path
            fill="#FFFFFF"
            d="M12.2 5.4c-3.9 0-6.2 2.6-6.2 5.4 0 1.3.7 2.9 1.8 3.4.2.1.3 0 .4-.2l.3-1c0-.1 0-.2-.1-.3-.4-.5-.7-1.3-.7-2.1 0-2.1 1.6-4.1 4.3-4.1 2.3 0 3.9 1.4 3.9 3.7 0 2.5-1.3 4.3-3 4.3-.9 0-1.6-.7-1.4-1.6.3-1.1.8-2.3.8-3.1 0-.7-.4-1.3-1.2-1.3-.9 0-1.7 1-1.7 2.2 0 .8.3 1.4.3 1.4l-1.1 4.6c-.3 1.3-.1 2.9 0 3.1.1.1.2.1.2 0 .1-.2 1.1-1.5 1.4-2.8l.6-2.3c.3.6 1.2 1.1 2.1 1.1 2.8 0 4.8-2.5 4.8-5.7 0-3-2.5-5.1-5.5-5.1z"
          />
        </svg>
      );

    case "youtube":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="1.5" y="4.5" width="21" height="15" rx="4.2" fill="#FF0000" />
          <path fill="#FFFFFF" d="M10 8.8l6 3.2-6 3.2V8.8z" />
        </svg>
      );

    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2" />
          <path
            fill="#FFFFFF"
            d="M6.9 9.7h2.6v8.1H6.9V9.7zm1.3-4.1a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM11.1 9.7h2.5v1.1h.04c.35-.66 1.2-1.36 2.47-1.36 2.64 0 3.13 1.74 3.13 4v4.36h-2.6v-3.86c0-.92-.02-2.1-1.28-2.1-1.28 0-1.48 1-1.48 2.03v3.93h-2.78V9.7z"
          />
        </svg>
      );
  }
}

export function GetFoundLogoBand({ band }: { band: "top" | "bottom" }) {
  const bandRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [delays, setDelays] = useState<Partial<Record<PlatformId, number>>>({});

  useLayoutEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let animRaf = 0;

    const onActiveChange = (event: Event) => {
      if (animRaf) {
        window.cancelAnimationFrame(animRaf);
        animRaf = 0;
      }
      const active = Boolean((event as CustomEvent<{ active: boolean }>).detail?.active);
      if (reduced) {
        setVisible(true);
        return;
      }
      if (!active) {
        setVisible(false);
        return;
      }
      let schedule = eventDelayCache.get(event);
      if (!schedule) {
        schedule = buildRandomDelays(ALL_PLATFORM_IDS, 180, 115, 35);
        eventDelayCache.set(event, schedule);
      }
      setDelays(schedule);
      setVisible(false);
      animRaf = window.requestAnimationFrame(() => {
        animRaf = 0;
        setVisible(true);
      });
    };

    document.addEventListener("mappy:leads-intro-active", onActiveChange);

    let mobileTriggered = false;
    const el = bandRef.current;
    const io = el
      ? new IntersectionObserver(
          (entries, observer) => {
            if (!document.documentElement.classList.contains("mobile-cinematic-mode") || mobileTriggered) return;
            if (entries.some((entry) => entry.isIntersecting)) {
              mobileTriggered = true;
              if (reduced) {
                setVisible(true);
              } else {
                const bandIds = (band === "top" ? TOP_PLATFORMS : BOTTOM_PLATFORMS).map((item) => item.id);
                setDelays(buildRandomDelays(bandIds, 90, 120, 30));
                setVisible(true);
              }
              observer.disconnect();
            }
          },
          { threshold: 0.2 }
        )
      : null;
    if (el && io) io.observe(el);

    return () => {
      if (animRaf) {
        window.cancelAnimationFrame(animRaf);
      }
      document.removeEventListener("mappy:leads-intro-active", onActiveChange);
      io?.disconnect();
    };
  }, [band]);

  useEffect(() => {
    const bandEl = bandRef.current;
    if (!bandEl) return;
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || reduced) return;
    setupGsap();
    const chips = Array.from(bandEl.querySelectorAll<HTMLElement>(".leads-platform-chip"));
    const held = new Set<HTMLElement>();
    const clamp = gsap.utils.clamp(-STICK_MAX, STICK_MAX);

    const onMove = (e: PointerEvent) => {
      if (bandEl.dataset.visible !== "true" || bandEl.offsetParent === null) return;
      chips.forEach((chip) => {
        const face = chip.firstElementChild as HTMLElement | null;
        if (!face) return;
        // measure the outer chip: it doesn't move with the face, so no feedback loop
        const r = chip.getBoundingClientRect();
        const inside =
          e.clientX > r.left - STICK_RANGE && e.clientX < r.right + STICK_RANGE &&
          e.clientY > r.top - STICK_RANGE && e.clientY < r.bottom + STICK_RANGE;
        if (inside) {
          held.add(chip);
          chip.classList.add("is-held");
          gsap.to(face, {
            x: clamp((e.clientX - (r.left + r.width / 2)) * STICK_PULL),
            y: clamp((e.clientY - (r.top + r.height / 2)) * STICK_PULL),
            scale: 1.08,
            duration: 0.4,
            ease: "power3.out",
            overwrite: "auto",
          });
        } else if (held.has(chip)) {
          held.delete(chip);
          chip.classList.remove("is-held");
          gsap.to(face, { x: 0, y: 0, scale: 1, duration: 1.1, ease: "elastic.out(1, 0.35)", overwrite: "auto" });
        }
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      chips.forEach((chip) => {
        const face = chip.firstElementChild;
        if (face) gsap.killTweensOf(face);
      });
    };
  }, []);

  const items = band === "top" ? TOP_PLATFORMS : BOTTOM_PLATFORMS;

  return (
    <div
      ref={bandRef}
      className={`leads-platform-band is-${band}`}
      data-visible={visible ? "true" : "false"}
      aria-label={band === "top" ? "AI and search discovery platforms" : "Social and visual discovery platforms"}
    >
      {items.map((item) => (
        <span
          key={item.id}
          className={`leads-platform-chip is-${item.slot}`}
          style={{ "--pop-delay": `${delays[item.id] ?? 0}ms` } as CSSProperties}
        >
          {/* the face carries the look and the sticky hover; the outer chip keeps the CSS pop/float */}
          <span className="lpc-face">
            <PlatformIcon id={item.id} />
            <span>{item.name}</span>
          </span>
        </span>
      ))}
    </div>
  );
}
