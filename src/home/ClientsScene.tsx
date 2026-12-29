import Sweep from "@/components/Sweep";
import { useEffect, useRef } from "react";
import Img from "@/components/Img";
import AE from "country-flag-icons/react/3x2/AE";
import GB from "country-flag-icons/react/3x2/GB";
import IE from "country-flag-icons/react/3x2/IE";
import PK from "country-flag-icons/react/3x2/PK";
import SA from "country-flag-icons/react/3x2/SA";
import { gsap, setupGsap } from "@/lib/gsap";
import type { Case, Market } from "@/lib/cases";
import { hide, rise, show } from "./entrances";
import ClientArt from "./ClientArt";
import { CLIENT_CARDS } from "./data";
import "./clients.css";
import { SceneTitle, useSceneIntro, type TitleWord } from "./SceneTitle";

/**
 * "Who we work for": six tall cards in a row, each led by its one number and a
 * drawing of it (ClientArt.tsx). They wipe in one after another.
 *
 * One card is always open: it widens, its number grows, and the story and the
 * way into the case study appear. The bright moves from card to card by itself
 * (the tour) until you point at, tab to or tap one; then that card opens, and
 * the tour goes on once you leave. The whole card is the link.
 *
 * The engine cues it with `mappy:scene-arrive` / `mappy:scene-leave` (id "clients"),
 * like every other scene. Reduced motion gets the plain list.
 */

/** How long the tour stays on a card, in seconds. Matches --cl-stay in clients.css. */
const STAY = 3.8;

const TITLE: TitleWord[][] = [[{ text: "Who" }, { text: "we" }, { text: "work", accent: true }, { text: "for.", accent: true }]];

type FlagIcon = typeof GB;
const MARKET_FLAGS: Record<Market, { Flag: FlagIcon; name: string }[]> = {
  "UK & Ireland": [{ Flag: GB, name: "United Kingdom" }, { Flag: IE, name: "Ireland" }],
  "Saudi Arabia": [{ Flag: SA, name: "Saudi Arabia" }],
  UAE: [{ Flag: AE, name: "United Arab Emirates" }],
  Pakistan: [{ Flag: PK, name: "Pakistan" }],
};

function Flags({ market }: { market: Market }) {
  return (
    <span className="cl-flags" role="img" aria-label={market}>
      {MARKET_FLAGS[market].map(({ Flag, name }) => (
        <Flag key={name} />
      ))}
    </span>
  );
}

function Mark({ c }: { c: Case }) {
  if (!c.logo.src) return <span className="cl-wordmark">{c.logo.text?.main}</span>;
  return <Img src={c.logo.src} alt="" width={120} height={34} sizes="160px" className="cl-logo" draggable={false} />;
}

function CardFront({ c }: { c: Case }) {
  return (
    <span className="cd-front">
      <ClientArt slug={c.slug} shape="tall" />
      <span className="cl-fill" aria-hidden="true" />
      <span className="cl-top">
        <Mark c={c} />
        <Flags market={c.market} />
      </span>
      <span className="cl-stagebox" aria-hidden="true">
        <span className="cl-timer" />
        <ClientArt slug={c.slug} shape="wide" />
      </span>
      <span className="cl-facts">
        <span className="cl-name">{c.name}</span>
        <b className="cl-num">{c.stat.value}</b>
        <span className="cl-label">{c.stat.label}</span>
        <span className="cl-more">
          <span className="cl-more-in">
            <span className="cl-story">{c.summary}</span>
            <span className="cl-go sweep"><Sweep>See the case study</Sweep></span>
          </span>
        </span>
      </span>
    </span>
  );
}

// Survives effect re-runs (hot reload, strict mode): the cards come in once per page load.
let inPlace = false;
let openCard = 0;

function useCards(root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    setupGsap();
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cinematic = () => html.classList.contains("cinematic-mode") && !html.classList.contains("mobile-cinematic-mode");

    const grid = el.querySelector<HTMLElement>(".cd-grid");
    const slots = Array.from(el.querySelectorAll<HTMLElement>(".cd-slot"));
    const cards = slots.map((s) => s.querySelector<HTMLElement>(".cd-card")!);
    if (!grid || !cards.length) return;

    let entrance: gsap.core.Timeline | null = null;
    let ready = inPlace;
    let here = false; // the scene is on screen
    let held = false; // someone is on a card
    let next: gsap.core.Tween | null = null;

    /** One card is open at a time; null while they're coming in. */
    const open = (index: number | null) => {
      if (index !== null) openCard = index;
      slots.forEach((slot, i) => slot.classList.toggle("is-open", i === index));
      grid.classList.toggle("is-arriving", index === null);
    };

    /** The tour: stay on the open card, then move on. */
    const tour = () => {
      next?.kill();
      next = null;
      const on = here && ready && !held;
      grid.classList.toggle("is-touring", on);
      if (!on) return;
      next = gsap.delayedCall(STAY, () => {
        open((openCard + 1) % slots.length);
        tour();
      });
    };

    const setPre = () => {
      entrance?.kill();
      entrance = null;
      ready = false;
      open(null);
      hide(cards);
    };

    const setFinal = () => {
      entrance?.kill();
      entrance = null;
      show(cards);
      ready = inPlace = true;
      open(openCard);
      tour();
    };

    const play = () => {
      setPre();
      entrance = gsap.timeline({ onComplete: setFinal });
      rise(entrance, cards, 0.3);
      entrance.call(() => open(openCard), [], 1.1); // while the last ones are still settling
    };

    // ---- cue from the engine
    const mine = (e: Event) => (e as CustomEvent<{ id?: string }>).detail?.id === "clients";
    const onArrive = (e: Event) => {
      if (!mine(e)) return;
      // a resize re-announces the scene: that isn't a new visit, so a held card stays held
      if (!here) held = false;
      here = true;
      if (ready) tour();
      else if (!cinematic() || reduce) setFinal();
      else if (!entrance) play();
    };
    const onLeave = (e: Event) => {
      if (!mine(e)) return;
      here = false;
      if (entrance) setFinal();
      else tour();
    };
    document.addEventListener("mappy:scene-arrive", onArrive);
    document.addEventListener("mappy:scene-leave", onLeave);
    if (ready) open(openCard);
    const raf = requestAnimationFrame(() => {
      const stage = el.closest<HTMLElement>("[data-story-overlay]");
      if (!ready && cinematic() && !reduce && stage?.hidden) setPre();
      // opened by a direct link: the scene was already up before we could listen
      else if (!here && cinematic() && stage && !stage.hidden && !stage.inert) {
        here = true;
        setFinal();
      }
    });

    // ---- the card you point at, tab to or tap opens
    const off = new AbortController();
    const { signal } = off;
    cards.forEach((card, i) => {
      let tapToOpen = false;
      const show = () => {
        if (!ready) return;
        if (!slots[i].classList.contains("is-open")) open(i);
        if (!held) {
          held = true;
          tour();
        }
      };
      card.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") show(); }, { signal });
      card.addEventListener("focus", show, { signal });
      // touch has no hover: the first tap opens the card, the next one follows the link
      card.addEventListener("pointerdown", (e) => { tapToOpen = e.pointerType !== "mouse" && !slots[i].classList.contains("is-open"); }, { signal });
      card.addEventListener("click", (e) => { if (tapToOpen) { e.preventDefault(); show(); tapToOpen = false; } }, { signal });
    });

    const release = () => {
      if (!held || grid.contains(document.activeElement)) return;
      held = false;
      tour();
    };
    grid.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") release(); }, { signal });
    grid.addEventListener("focusout", (e) => { if (!grid.contains(e.relatedTarget as Node | null)) requestAnimationFrame(release); }, { signal });

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mappy:scene-arrive", onArrive);
      document.removeEventListener("mappy:scene-leave", onLeave);
      off.abort();
      entrance?.kill();
      next?.kill();
      show(cards);
    };
  }, [root]);
}

export default function ClientsScene() {
  const root = useRef<HTMLDivElement>(null);
  useSceneIntro(root, "clients", { once: true });
  useCards(root);

  return (
    <div ref={root} className="story-inner cl-stage">
      <div className="story-beat" data-beat="clients-1">
        <SceneTitle lines={TITLE} label="Who we work for." />
        <p className="sc-lede">
          Established teams in <strong>four markets</strong> who do great work and want steady growth, without having to learn AI.
        </p>
      </div>

      <div className="story-beat" data-beat="clients-cards">
        <div className="cd-grid" role="list" aria-label="Clients SolvoLab works with">
          {CLIENT_CARDS.map((c) => (
            <div key={c.slug} className="cd-slot" role="listitem">
              <a className="cd-card" href={`/work/${c.slug}`} data-magnetic="off" draggable={false}>
                <CardFront c={c} />
              </a>
            </div>
          ))}
        </div>

        {/* reduced motion: the same cards as a list that opens in place */}
        <div id="clients-answers" className="cl-list" role="region" aria-label="Clients SolvoLab works with">
          {CLIENT_CARDS.map((c, i) => (
            <details key={c.slug} name="clients" open={i === 0}>
              <summary>
                <span className="cl-row-top">
                  <Mark c={c} />
                  <Flags market={c.market} />
                </span>
                <span className="cl-name">{c.name}</span>
                <b className="cl-num">{c.stat.value}</b>
                <span className="cl-label">{c.stat.label}</span>
              </summary>
              <p>{c.summary}</p>
              <a href={`/work/${c.slug}`} className="cl-go sweep"><Sweep>See the case study</Sweep></a>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
