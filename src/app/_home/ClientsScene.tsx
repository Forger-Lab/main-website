"use client";
/* eslint-disable @next/next/no-img-element -- static brand mark on the card backs */
import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import AE from "country-flag-icons/react/3x2/AE";
import GB from "country-flag-icons/react/3x2/GB";
import IE from "country-flag-icons/react/3x2/IE";
import PK from "country-flag-icons/react/3x2/PK";
import SA from "country-flag-icons/react/3x2/SA";
import { Draggable, gsap, setupGsap } from "@/lib/gsap";
import type { Market } from "@/lib/cases";
import { SITE_MARK_PATH } from "@/lib/site";
import { CLIENT_PHYSICS_CARDS, type PhysicsClientCard } from "./data";
import { SceneTitle, useSceneIntro, type TitleWord } from "./SceneTitle";

/**
 * "Who we work for" — The Deal.
 *
 * The client cards arrive as a face-down deck that rises into frame, fans open
 * like a hand, then each card is dealt along an arc into its slot, flipping
 * face-up in flight. They land as a flat, aligned grid, so everything is
 * readable the moment the deal ends.
 *
 * After the deal:
 *   hover  rack focus: the card lifts and tilts toward the cursor with a sheen,
 *          the rest step back and dim
 *   drag   flick a card; it leans into the throw and snaps back to its slot
 *
 * The engine cues it with `mappy:scene-arrive` / `mappy:scene-leave` (id "clients"),
 * like every other scene. Reduced motion and the compact layout get the plain grid.
 */

const TITLE: TitleWord[][] = [[{ text: "Who" }, { text: "we" }, { text: "work", accent: true }, { text: "for.", accent: true }]];

type FlagIcon = typeof GB;
const MARKET_FLAGS: Record<Market, { Flag: FlagIcon; name: string }[]> = {
  "UK & Ireland": [{ Flag: GB, name: "United Kingdom" }, { Flag: IE, name: "Ireland" }],
  "Saudi Arabia": [{ Flag: SA, name: "Saudi Arabia" }],
  UAE: [{ Flag: AE, name: "United Arab Emirates" }],
  Pakistan: [{ Flag: PK, name: "Pakistan" }],
};
const ALL_FLAGS = Object.values(MARKET_FLAGS).flat();

function Flags({ flags, className }: { flags: { Flag: FlagIcon; name: string }[]; className: string }) {
  return (
    <span className={className} aria-hidden="true">
      {flags.map(({ Flag, name }) => (
        <Flag key={name} className="physics-flag" />
      ))}
    </span>
  );
}

/** Every card has the same anatomy: a fixed mark slot and a badge on the top
 *  row, a one-line title, a two-line stat, then the summary. */
function CardFront({ card }: { card: PhysicsClientCard }) {
  let mark: React.ReactNode;
  if (card.logo?.src) {
    mark = <Image src={card.logo.src} alt={card.logo.alt} width={120} height={34} sizes="140px" className="physics-logo-img" />;
  } else if (card.logo) {
    mark = <span className="physics-wordmark">{card.logo.text?.main}</span>;
  } else if (card.id === "markets") {
    mark = <Flags flags={ALL_FLAGS} className="physics-flag-row" />;
  } else {
    mark = <img src={SITE_MARK_PATH} alt="" width={38} height={34} className="physics-logo-img physics-logo-own" draggable={false} />;
  }
  return (
    <article className="cd-face cd-front feature-card physics-client-card">
      <div className="physics-logo-row">
        <span className="physics-mark">{mark}</span>
        <span className={card.id === "markets" ? "physics-badge is-reach" : "physics-badge"} title={card.market}>
          {card.market && <Flags flags={MARKET_FLAGS[card.market]} className="physics-badge-flags" />}
          <span className={card.market ? "physics-badge-text is-market" : "physics-badge-text"}>{card.market ?? card.badge}</span>
        </span>
      </div>
      <h3>{card.name}</h3>
      <strong className="physics-stat">{card.stat}</strong>
      <p>{card.summary}</p>
      <span className="cd-sheen" aria-hidden="true" />
    </article>
  );
}

// Survives effect re-runs (hot reload, strict mode): once dealt, always dealt this page load.
let dealtThisLoad = false;

function useDeal(root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    setupGsap();
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cinematic = () => html.classList.contains("cinematic-mode") && !html.classList.contains("mobile-cinematic-mode");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const grid = el.querySelector<HTMLElement>(".cd-grid");
    const slots = Array.from(el.querySelectorAll<HTMLElement>(".cd-slot"));
    const cards = slots.map((s) => s.querySelector<HTMLElement>(".cd-card")!);
    if (!grid || !cards.length) return;
    const n = cards.length;
    const mid = (n - 1) / 2;

    let deal: gsap.core.Timeline | null = null;
    let dealt = dealtThisLoad;
    let drags: Draggable[] = [];
    const returns = new Map<HTMLElement, gsap.core.Timeline>();

    const killAll = () => {
      deal?.kill();
      deal = null;
      returns.forEach((t) => t.kill());
      returns.clear();
      drags.forEach((d) => d.kill());
      drags = [];
      grid.classList.remove("is-focus");
      slots.forEach((s) => s.classList.remove("is-active"));
    };

    // Face down, out of frame, waiting for the cue.
    const setPre = () => {
      killAll();
      dealt = false;
      gsap.set(slots, { zIndex: (i: number) => n - i });
      gsap.set(cards, { autoAlpha: 0, x: 0, y: 0, rotation: 0, rotationX: 0, rotationY: 180, scale: 0.78 });
    };

    const setFinal = () => {
      killAll();
      gsap.set(cards, { clearProps: "all" });
      gsap.set(slots, { clearProps: "zIndex" });
      dealt = dealtThisLoad = true;
    };

    const enableDrag = () => {
      if (!fine) return;
      drags = cards.map((card, i) => {
        let vx = 0;
        let vy = 0;
        let lastX = 0;
        let lastY = 0;
        let lastT = 0;
        const lean = gsap.quickTo(card, "rotation", { duration: 0.35, ease: "power3.out" });
        return Draggable.create(card, {
          type: "x,y",
          zIndexBoost: false,
          minimumMovement: 4,
          onPress() {
            returns.get(card)?.kill();
            slots[i].style.zIndex = "60";
            lastX = this.x;
            lastY = this.y;
            lastT = performance.now();
            vx = vy = 0;
          },
          onDrag() {
            const now = performance.now();
            const dt = Math.max(16, now - lastT);
            vx = gsap.utils.interpolate(vx, ((this.x - lastX) / dt) * 1000, 0.4);
            vy = gsap.utils.interpolate(vy, ((this.y - lastY) / dt) * 1000, 0.4);
            lastX = this.x;
            lastY = this.y;
            lastT = now;
            lean(gsap.utils.clamp(-14, 14, vx * 0.012));
          },
          onRelease() {
            // carry the throw a little, then spring home
            const t = gsap
              .timeline({ onComplete: () => { slots[i].style.zIndex = ""; returns.delete(card); } })
              .to(card, {
                x: `+=${gsap.utils.clamp(-160, 160, vx * 0.12)}`,
                y: `+=${gsap.utils.clamp(-120, 120, vy * 0.12)}`,
                rotation: gsap.utils.clamp(-18, 18, vx * 0.02),
                duration: 0.22,
                ease: "power2.out",
              })
              .to(card, { x: 0, y: 0, rotation: 0, duration: 1.15, ease: "elastic.out(1, 0.5)" });
            returns.set(card, t);
          },
        })[0];
      });
    };

    const play = () => {
      killAll();
      dealt = false;
      // Everything is measured from the cards' resting slots, so the deal lands exactly in the layout.
      const box = grid.getBoundingClientRect();
      const deckX = box.left + box.width / 2;
      const deckY = box.top + box.height * 0.55;
      const home = slots.map((s) => {
        const r = s.getBoundingClientRect();
        return { dx: deckX - (r.left + r.width / 2), dy: deckY - (r.top + r.height / 2) };
      });
      const rise = window.innerHeight * 0.7;

      gsap.set(slots, { zIndex: (i: number) => n - i });
      gsap.set(cards, {
        autoAlpha: 1,
        x: (i: number) => home[i].dx,
        y: (i: number) => home[i].dy + rise,
        rotation: (i: number) => (i - mid) * 1.4,
        rotationX: 0,
        rotationY: 180,
        scale: 0.78,
      });

      deal = gsap.timeline({
        delay: 0.3,
        onComplete: () => {
          gsap.set(slots, { clearProps: "zIndex" });
          gsap.set(cards, { clearProps: "transform,rotation,rotationX,rotationY,scale,x,y" });
          dealt = dealtThisLoad = true;
          enableDrag();
        },
      });

      // 1. the deck rises into frame
      deal.to(cards, { y: (i: number) => home[i].dy, duration: 0.85, ease: "expo.out", stagger: { each: 0.015, from: "end" } }, 0);
      // 2. it fans open like a hand of cards
      deal.to(
        cards,
        {
          x: (i: number) => home[i].dx + (i - mid) * 26,
          y: (i: number) => home[i].dy + Math.abs(i - mid) * 7,
          rotation: (i: number) => (i - mid) * 7,
          duration: 0.5,
          ease: "power3.inOut",
        },
        0.62,
      );
      // 3. dealt one by one along an arc, flipping face up in flight
      cards.forEach((card, i) => {
        const at = 1.08 + i * 0.11;
        const fromX = home[i].dx + (i - mid) * 26;
        const fromY = home[i].dy + Math.abs(i - mid) * 7;
        const lift = Math.min(260, 110 + Math.hypot(fromX, fromY) * 0.25);
        deal!
          .call(() => { slots[i].style.zIndex = String(20 + i); }, [], at)
          .to(
            card,
            {
              motionPath: {
                path: [
                  { x: fromX * 0.45, y: fromY * 0.45 - lift },
                  { x: 0, y: 0 },
                ],
                curviness: 1.25,
              },
              duration: 0.95,
              ease: "power3.inOut",
            },
            at,
          )
          .to(card, { rotationY: 0, duration: 0.8, ease: "power2.inOut" }, at + 0.06)
          .to(card, { rotation: 0, duration: 0.95, ease: "back.out(1.6)" }, at)
          .to(card, { keyframes: { scale: [0.78, 1.08, 1], easeEach: "sine.inOut" }, duration: 0.95 }, at);
      });
    };

    // ---- cue from the engine
    const mine = (e: Event) => (e as CustomEvent<{ id?: string }>).detail?.id === "clients";
    // The deal plays once per visit. Coming back (from either side) finds the
    // cards already on the table; leaving mid-deal lands them where they belong.
    const onArrive = (e: Event) => {
      if (!mine(e) || dealt) return;
      if (!cinematic() || reduce) return setFinal();
      play();
    };
    const onLeave = (e: Event) => {
      if (!mine(e) || dealt || !deal) return;
      setFinal();
      enableDrag();
    };
    document.addEventListener("mappy:scene-arrive", onArrive);
    document.addEventListener("mappy:scene-leave", onLeave);
    if (dealt) enableDrag();
    const raf = requestAnimationFrame(() => {
      if (!dealt && cinematic() && !reduce && el.closest<HTMLElement>("[data-story-overlay]")?.hidden) setPre();
    });

    // ---- hover: rack focus, lift, tilt toward the cursor, sheen
    const cleanups: (() => void)[] = [];
    if (fine && !reduce) {
      cards.forEach((card, i) => {
        const front = card.querySelector<HTMLElement>(".cd-front")!;
        const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
        const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
        const enter = () => {
          if (!dealt) return;
          grid.classList.add("is-focus");
          slots[i].classList.add("is-active");
          gsap.to(card, { scale: 1.045, duration: 0.45, ease: "power3.out", overwrite: "auto" });
        };
        const move = (e: PointerEvent) => {
          if (!dealt) return;
          const r = front.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          ry((px - 0.5) * 12);
          rx(-(py - 0.5) * 10);
          front.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
          front.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        };
        const leave = () => {
          grid.classList.remove("is-focus");
          slots[i].classList.remove("is-active");
          if (!dealt) return;
          rx(0);
          ry(0);
          gsap.to(card, { scale: 1, duration: 0.5, ease: "power3.out", overwrite: "auto" });
        };
        card.addEventListener("pointerenter", enter);
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          card.removeEventListener("pointerenter", enter);
          card.removeEventListener("pointermove", move);
          card.removeEventListener("pointerleave", leave);
        });
      });
    }

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mappy:scene-arrive", onArrive);
      document.removeEventListener("mappy:scene-leave", onLeave);
      cleanups.forEach((f) => f());
      killAll();
      gsap.set(cards, { clearProps: "all" });
      gsap.set(slots, { clearProps: "zIndex" });
    };
  }, [root]);
}

export default function ClientsScene() {
  const root = useRef<HTMLDivElement>(null);
  useSceneIntro(root, "clients", { once: true });
  useDeal(root);

  return (
    <div ref={root} className="story-inner cl-stage">
      <div className="story-beat" data-beat="clients-1">
        <SceneTitle lines={TITLE} label="Who we work for." />
      </div>

      <div className="story-beat" data-beat="clients-cards">
        <div className="cd-grid" role="list" aria-label="Clients SolvoLab works with">
          {CLIENT_PHYSICS_CARDS.map((c) => (
            <div key={c.id} className="cd-slot" role="listitem">
              <div className="cd-card">
                <CardFront card={c} />
                <div className="cd-face cd-back" aria-hidden="true">
                  <span className="cd-medallion">
                    <img src={SITE_MARK_PATH} alt="" width={64} height={58} draggable={false} />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* compact layout: a plain accessible list */}
        <div id="clients-answers" className="mobile-faq-list" role="region" aria-label="Clients SolvoLab works with" tabIndex={0}>
          {CLIENT_PHYSICS_CARDS.map((c) => (
            <details key={c.id}>
              <summary>
                <span>
                  {c.name} · <small className="mobile-client-badge">{c.stat}</small>
                </span>
              </summary>
              <p>
                {c.summary}{" "}
                {c.slug && (
                  <Link href={`/work/${c.slug}`} className="mobile-client-link">
                    View case study →
                  </Link>
                )}
              </p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
