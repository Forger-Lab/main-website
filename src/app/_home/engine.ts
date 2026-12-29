import type gsapType from "gsap";
import { CHAPTER_IDS, type ChapterId } from "./data";

type GsapTimeline = ReturnType<typeof gsapType.timeline>;

let gsapInstance: typeof gsapType | null = null;
let gsapPromise: Promise<typeof gsapType> | null = null;

function loadGsap(): Promise<typeof gsapType> {
  if (gsapInstance) return Promise.resolve(gsapInstance);
  if (!gsapPromise) {
    gsapPromise = import("gsap").then((m) => {
      gsapInstance = m.default;
      return gsapInstance;
    });
  }
  return gsapPromise;
}

function getHashScene(): ChapterId | null {
  let raw = "";
  try {
    raw = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return null;
  }
  return CHAPTER_IDS.includes(raw as ChapterId) ? (raw as ChapterId) : null;
}

function setRailCurrent(sceneId: string) {
  const visible = sceneId !== "solvolab";
  document.querySelectorAll<HTMLElement>("[data-rail]").forEach((rail) => {
    rail.dataset.visible = visible ? "true" : "false";
    rail.inert = !visible;
  });
  document.querySelectorAll<HTMLElement>("[data-rail] [data-scene]").forEach((el) => {
    if (el.dataset.scene === sceneId) {
      el.setAttribute("aria-current", "location");
    } else {
      el.removeAttribute("aria-current");
    }
  });
}

export function initMappyExperience(): () => void {
  const html = document.documentElement;
  html.classList.add("mappy-solvo-page");

  const experience = document.querySelector<HTMLElement>(".map-experience");
  const viewport = document.querySelector<HTMLElement>(".map-viewport");

  const resetClasses = () => {
    html.classList.remove("cinematic-mode", "mobile-cinematic-mode");
    document.querySelectorAll<HTMLElement>("[data-scene]").forEach((el) => {
      el.removeAttribute("aria-current");
    });
  };

  const mountDesktopCinematic = (): (() => void) => {
    if (!experience || !viewport) return () => { };
    const overlays = new Map<ChapterId, HTMLElement>();
    CHAPTER_IDS.forEach((id) => {
      const overlay = viewport.querySelector<HTMLElement>(`[data-story-overlay="${id}"]`);
      if (overlay) overlays.set(id, overlay);
    });
    if (overlays.size !== CHAPTER_IDS.length) return () => { };
    const solvoOverlay = overlays.get("solvolab")!;
    const solvoInner = solvoOverlay.querySelector<HTMLElement>(".story-inner");
    if (!solvoInner) return () => { };

    overlays.forEach((overlay, key) => {
      if (key === "solvolab") {
        overlay.hidden = false;
        overlay.inert = false;
      } else {
        overlay.hidden = true;
        overlay.inert = true;
      }
    });
    html.classList.add("cinematic-mode");

    type SubChapterId = Exclude<ChapterId, "solvolab">;
    const SUB_CHAPTER_IDS: readonly SubChapterId[] = ["website", "leads", "automate", "clients", "start"];

    type StoryStop =
      | { kind: "hub"; focusBubble: SubChapterId }
      | {
          kind: "chapter";
          id: SubChapterId;
          websiteView?: "intro" | "cta";
          leadsView?: "intro" | "deck";
          automateView?: "intro" | "showcase";
          leadIndex?: number;
          showFooter?: boolean;
        };

    // Scroll transitions directly between chapters (shrinking back into the current bubble, then opening the next), with the hub at index 0.
    const stops: readonly StoryStop[] = [
      { kind: "hub", focusBubble: "website" },
      { kind: "chapter", id: "website", websiteView: "intro" },
      { kind: "chapter", id: "website", websiteView: "cta" },
      { kind: "chapter", id: "leads", leadsView: "intro" },
      { kind: "chapter", id: "leads", leadsView: "deck", leadIndex: 0 },
      { kind: "chapter", id: "leads", leadsView: "deck", leadIndex: 1 },
      { kind: "chapter", id: "leads", leadsView: "deck", leadIndex: 2 },
      { kind: "chapter", id: "automate", automateView: "intro" },
      { kind: "chapter", id: "automate", automateView: "showcase" },
      { kind: "chapter", id: "clients" },
      { kind: "chapter", id: "start" },
      { kind: "chapter", id: "start", showFooter: true },
    ];
    const last = stops.length - 1;
    const stopIndexForChapter = (id: ChapterId) => {
      if (id === "solvolab") return 0;
      const idx = stops.findIndex((s) => s.kind === "chapter" && s.id === id);
      return idx >= 0 ? idx : 0;
    };
    const chapterOf = (stop: StoryStop): ChapterId | "hub" =>
      stop.kind === "chapter" ? stop.id : "hub";

    experience.style.setProperty("--story-distance", "0px");

    let destroyed = false;
    let selected = 0;
    let shown: SubChapterId | "hub" = "hub";
    let busy = false;
    let flight: GsapTimeline | null = null;
    let websiteChange: GsapTimeline | ReturnType<typeof gsapType.to> | null = null;
    let websiteViewTl: GsapTimeline | null = null;
    let leadsChange: GsapTimeline | ReturnType<typeof gsapType.to> | null = null;
    let leadsViewTl: GsapTimeline | null = null;
    let automateChange: GsapTimeline | ReturnType<typeof gsapType.to> | null = null;
    let automateViewTl: GsapTimeline | null = null;
    let footerChange: GsapTimeline | null = null;
    let leadTimer: number | undefined;
    let physicsActive = false;
    let websiteCtaActive = false;
    let leadsIntroActive = false;
    let automateIntroActive = false;
    let automateShowcaseActive = false;
    let footerOpen = false;
    let hashRaf = 0;
    let wheelAccum = 0;
    let wheelLockedUntil = 0;
    // When the current chain of lock extensions began. A gesture may hold the
    // lock for at most WHEEL_LOCK_CAP: momentum tails get swallowed, but a user
    // who keeps scrolling (long strokes, back-to-back swipes, touchpads that
    // stream evenly) still moves on about once per second instead of getting stuck.
    let wheelLockAnchor = 0;
    const WHEEL_LOCK_CAP = 900;
    // Strongest delta in the current chain. Momentum only decays, so past the
    // cap a delta must still be a good share of this to count as real scrolling.
    let wheelChainPeak = 0;
    const lockWheel = (now: number, ms: number) => {
      if (now >= wheelLockedUntil) {
        wheelLockAnchor = now;
        wheelChainPeak = 0;
      }
      wheelLockedUntil = Math.max(wheelLockedUntil, now + ms);
    };
    let lastWheelTime = 0;
    let lastWheelDelta = 0;
    let lastWheelDir = 0;
    // New-swipe detection. Momentum only ever decays, so a real new swipe shows up
    // as deltas climbing well above the trough the tail had sunk to. The swipe that
    // just moved the story can't count twice: it has to fade (re-arm) first.
    let wheelArmed = true;
    let wheelRise = 0;
    let wheelTrough = Infinity;
    const disarmWheel = () => {
      wheelArmed = false;
      wheelRise = 0;
      wheelTrough = Infinity;
    };
    // A real swipe that lands while a transition is playing isn't dropped: it is
    // held here and performed the moment the story is free again.
    let queuedStep: { dir: number; at: number; mag: number } | null = null;
    let queueRaf = 0;
    const QUEUE_TTL = 1100;
    const destinations = new Map<SubChapterId, { clip: string; origin: string }>();

    // Chapters that open out of an isometric slab on the hero card: the slab
    // stands up, then grows into the full section.
    const RISE_IDS: ReadonlySet<SubChapterId> = new Set<SubChapterId>(["website", "leads", "automate"]);
    const RISE_REVEAL = 1.12; // where the rise timeline hands over to the chapter
    const SLAB_LIFT = 0.09; // how far a highlighted slab floats, × its side (--lift in .hc-slab.is-active)
    let flightIsRise = false;
    /** undo everything buildRise put on the hub and the overlay */
    let dropRise: (() => void) | null = null;
    /** re-aim at the slab before going back: the hub may have moved since */
    let relocateRise: (() => void) | null = null;
    // Scroll-scrubbed hub <-> website rise. origin 0 = started on the hub.
    // kind "rise": hub <-> website (drives `flight`)
    // kind "view": website intro <-> cta (drives `websiteViewTl`)
    type Handoff = {
      id: SubChapterId;
      from: number; // stop index of the first view
      to: number; // stop index of the second view
      tl: () => GsapTimeline | null;
      busy: () => boolean;
      commit: (end: 0 | 1) => void;
    };
    let scrub: {
      kind: "rise" | "view";
      handoff?: Handoff;
      origin: 0 | 1;
      target: number;
      tl: GsapTimeline;
      tween: ReturnType<typeof gsapType.to> | null;
      /** past the hand-off point: the rest plays on its own, wheel is ignored */
      committing?: boolean;
    } | null = null;

    function resetRise() {
      flightIsRise = false;
      overlays.forEach((overlay) => {
        if (!overlay.hasAttribute("data-rising")) return;
        overlay.removeAttribute("data-rising");
        overlay.style.removeProperty("transform");
        overlay.style.removeProperty("transform-origin");
      });
      dropRise?.();
      dropRise = null;
      relocateRise = null;
    }

    function killScrub() {
      if (!scrub) return;
      scrub.tween?.kill();
      scrub = null;
    }

    const footerLayer = document.querySelector<HTMLElement>("[data-home-footer-layer]");
    const footerPanel = footerLayer?.querySelector<HTMLElement>("[data-home-footer]") ?? null;
    const footerBackdrop = footerLayer?.querySelector<HTMLElement>("[data-home-footer-backdrop]") ?? null;
    // The footer rises inside a sheet whose top edge bends (same move as the mobile
    // nav): the strip bulges up while the sheet travels and flattens as it lands.
    const footerSheet = footerLayer?.querySelector<HTMLElement>("[data-home-footer-sheet]") ?? null;
    const footerBend = footerLayer?.querySelector<SVGPathElement>("[data-home-footer-bend]") ?? null;
    const BEND_CURVED = "M0 100 Q50 -100 100 100 Z";
    const BEND_STRAIGHT = "M0 100 Q50 100 100 100 Z";
    const bendHeight = () => footerBend?.ownerSVGElement?.getBoundingClientRect().height ?? 0;

    const clearSolvoInnerTransform = () => {
      solvoInner.style.removeProperty("transform");
      solvoInner.style.removeProperty("transform-origin");
      solvoInner.style.removeProperty("opacity");
    };

    function clearLeadTimer() {
      if (leadTimer !== undefined) {
        window.clearTimeout(leadTimer);
        leadTimer = undefined;
      }
    }

    function syncLeadCard(animate: boolean) {
      const stop = stops[selected];
      const idx = stop.kind === "chapter" && typeof stop.leadIndex === "number" ? stop.leadIndex : 0;
      document.dispatchEvent(new CustomEvent("mappy:lead-index", { detail: { index: idx } }));
      clearLeadTimer();
      if (!animate) return;
      busy = true;
      leadTimer = window.setTimeout(() => {
        leadTimer = undefined;
        busy = false;
      }, 560); // a throw / lift reads as one beat; swipes meanwhile are queued
    }

    function setHubFocus(focusId?: SubChapterId) {
      solvoOverlay.querySelectorAll<HTMLElement>("[data-hub-bubble]").forEach((el) => {
        if (focusId && el.dataset.hubBubble === focusId) el.dataset.nextStep = "true";
        else delete el.dataset.nextStep;
      });
    }

    function measure() {
      clearSolvoInnerTransform();
      const vp = viewport!.getBoundingClientRect();
      for (const id of SUB_CHAPTER_IDS) {
        const bubble = solvoOverlay.querySelector<HTMLElement>(`[data-hub-bubble="${id}"]`);
        if (bubble && vp.width > 0 && vp.height > 0) {
          const r = bubble.getBoundingClientRect();
          const top = Math.max(0, r.top - vp.top);
          const right = Math.max(0, vp.right - r.right);
          const bottom = Math.max(0, vp.bottom - r.bottom);
          const left = Math.max(0, r.left - vp.left);
          const radius = Math.round(Math.min(r.height / 2, 24));
          const cx = Math.round(r.left + r.width / 2 - vp.left);
          const cy = Math.round(r.top + r.height / 2 - vp.top);
          destinations.set(id, {
            clip: `inset(${Math.round(top)}px ${Math.round(right)}px ${Math.round(bottom)}px ${Math.round(left)}px round ${radius}px)`,
            origin: `${cx}px ${cy}px`,
          });
        } else {
          destinations.set(id, {
            clip: "inset(42% 20% 42% 52% round 22px)",
            origin: "66% 50%",
          });
        }
      }
    }

    function setPhysics(active: boolean) {
      if (physicsActive === active) return;
      physicsActive = active;
      document.dispatchEvent(new CustomEvent("mappy:faq-physics", { detail: { active } }));
    }

    function setWebsiteCtaActive(active: boolean) {
      if (websiteCtaActive === active) return;
      websiteCtaActive = active;
      document.dispatchEvent(new CustomEvent("mappy:website-cta-active", { detail: { active } }));
    }

    function setLeadsIntroActive(active: boolean) {
      if (leadsIntroActive === active) return;
      leadsIntroActive = active;
      document.dispatchEvent(new CustomEvent("mappy:leads-intro-active", { detail: { active } }));
    }

    function setAutomateIntroActive(active: boolean) {
      if (automateIntroActive === active) return;
      automateIntroActive = active;
      document.dispatchEvent(new CustomEvent("mappy:automate-intro-active", { detail: { active } }));
    }

    function setAutomateShowcaseActive(active: boolean) {
      if (automateShowcaseActive === active) return;
      automateShowcaseActive = active;
      document.dispatchEvent(new CustomEvent("mappy:automate-showcase-active", { detail: { active } }));
    }

    /**
     * Website intro -> cta, as one timeline that scroll scrubs (0 = intro,
     * 1 = cta). The intro copy and screen drift up and dissolve; the cta lines
     * rise from below one by one, the gradient highlights sweep in, then the
     * form. Class names come from WebsiteScene.tsx.
     */
    function getWebsiteViewTl(): GsapTimeline | null {
      if (websiteViewTl || !gsapInstance) return websiteViewTl;
      const gsap = gsapInstance;
      const ov = overlays.get("website")!;
      const copy = ov.querySelector(".ws-copy");
      const media = ov.querySelector(".ws-media-beat");
      const waves = ov.querySelector(".section-waves");
      const lines = ov.querySelectorAll(".ws-cta-line");
      const hls = ov.querySelectorAll(".ws-hl");
      const sub = ov.querySelector(".ws-cta-sub");
      const form = ov.querySelector(".ws-cta-form");
      if (!copy || !media || !lines.length) return null;
      const ctaTitle = ov.querySelector(".ws-cta-title");
      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      // first half: the intro leaves, upward…
      tl.fromTo(copy, { y: 0, autoAlpha: 1, filter: "blur(0px)" }, { y: -120, autoAlpha: 0, filter: "blur(8px)", duration: 0.42, ease: "power1.in" }, 0)
        .fromTo(media, { y: 0, autoAlpha: 1, scale: 1 }, { y: -170, autoAlpha: 0, scale: 0.94, duration: 0.46, ease: "power1.in" }, 0.03)
        // …second half: the cta arrives from below, line by line
        .fromTo(
          lines,
          { y: 110, autoAlpha: 0, filter: "blur(10px)" },
          { y: 0, autoAlpha: 1, filter: "blur(0px)", duration: 0.36, ease: "power2.out", stagger: 0.08 },
          0.48
        )
        .fromTo(hls, { "--hl": 0 }, { "--hl": 1, duration: 0.24, ease: "power2.inOut", stagger: 0.14 }, 0.68);
      if (ctaTitle) tl.fromTo(ctaTitle, { "--cta-rule": 0 }, { "--cta-rule": 1, duration: 0.26, ease: "power2.inOut" }, 0.74);
      if (sub) tl.fromTo(sub, { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.28, ease: "power2.out" }, 0.78);
      if (form) tl.fromTo(form, { y: 70, autoAlpha: 0, scale: 0.97 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.3, ease: "power2.out" }, 0.84);
      if (waves) tl.fromTo(waves, { y: 0 }, { y: -70, duration: 1.14 }, 0);
      tl.progress(0);
      websiteViewTl = tl;
      return tl;
    }

    function updateWebsiteView(animate = false) {
      const overlay = overlays.get("website")!;
      const stop = stops[selected];
      const view = stop.kind === "chapter" && stop.websiteView === "cta" ? "cta" : "intro";
      const target = view === "cta" ? 1 : 0;
      const tl = getWebsiteViewTl();
      if (overlay.dataset.websiteView === view && !websiteChange && (!tl || tl.progress() === target)) {
        if (animate) busy = false;
        return;
      }
      websiteChange?.kill();
      websiteChange = null;
      overlay.dataset.websiteView = view;
      if (view === "intro") setWebsiteCtaActive(false);
      if (!animate || !tl || !gsapInstance) {
        tl?.progress(target);
        if (view === "cta") setWebsiteCtaActive(animate);
        if (animate) busy = false;
        return;
      }
      if (view === "cta") setWebsiteCtaActive(true);
      busy = true;
      websiteChange = gsapInstance.to(tl, {
        progress: target,
        duration: 1.15,
        ease: "power2.inOut",
        onComplete: () => {
          websiteChange = null;
          busy = false;
        },
      });
    }


    /**
     * Get found intro -> card deck, scrubbed like the website hand-off
     * (0 = intro, 1 = deck). The platform chip bands fly apart (up / down),
     * the copy and visual drift up and dissolve, then the deck heading and
     * the cards arrive from below. Class names come from LeadsScene.tsx.
     */
    function getLeadsViewTl(): GsapTimeline | null {
      if (leadsViewTl || !gsapInstance) return leadsViewTl;
      const gsap = gsapInstance;
      const ov = overlays.get("leads")!;
      const top = ov.querySelector('[data-beat="leads-intro-logos-top"]');
      const bottom = ov.querySelector('[data-beat="leads-intro-logos-bottom"]');
      const copy = ov.querySelector(".ls-copy");
      const media = ov.querySelector('[data-beat="leads-intro-media"]');
      const deckTitle = ov.querySelector('[data-beat="leads-1"]');
      const deckRule = ov.querySelector('[data-beat="leads-1"] h2');
      const deck = ov.querySelector('[data-beat="leads-cards"]');
      const waves = ov.querySelector(".section-waves");
      if (!copy || !media || !deckTitle || !deck) return null;
      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      if (top) tl.fromTo(top, { y: 0, autoAlpha: 1 }, { y: -180, autoAlpha: 0, duration: 0.44, ease: "power1.in" }, 0);
      if (bottom) tl.fromTo(bottom, { y: 0, autoAlpha: 1 }, { y: 180, autoAlpha: 0, duration: 0.44, ease: "power1.in" }, 0);
      tl.fromTo(copy, { y: 0, autoAlpha: 1, filter: "blur(0px)" }, { y: -120, autoAlpha: 0, filter: "blur(8px)", duration: 0.42, ease: "power1.in" }, 0.02)
        .fromTo(media, { y: 0, autoAlpha: 1, scale: 1 }, { y: -170, autoAlpha: 0, scale: 0.94, duration: 0.46, ease: "power1.in" }, 0.04)
        .fromTo(
          deckTitle,
          { y: 110, autoAlpha: 0, filter: "blur(10px)" },
          { y: 0, autoAlpha: 1, filter: "blur(0px)", duration: 0.38, ease: "power2.out" },
          0.48
        )
        .fromTo(deck, { y: 130, autoAlpha: 0, scale: 0.96 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.42, ease: "power2.out" }, 0.62);
      if (deckRule) tl.fromTo(deckRule, { "--rule": 0 }, { "--rule": 1, duration: 0.28, ease: "power2.inOut" }, 0.66);
      if (waves) tl.fromTo(waves, { y: 0 }, { y: -70, duration: 1.04 }, 0);
      tl.progress(0);
      leadsViewTl = tl;
      return tl;
    }

    function updateLeadsView(animate = false): boolean {
      const overlay = overlays.get("leads")!;
      const stop = stops[selected];
      const view = stop.kind === "chapter" && stop.leadsView === "deck" ? "deck" : "intro";
      const target = view === "deck" ? 1 : 0;
      const tl = getLeadsViewTl();
      if (overlay.dataset.leadsView === view && !leadsChange && (!tl || tl.progress() === target)) {
        return false;
      }
      leadsChange?.kill();
      leadsChange = null;
      clearLeadTimer();
      overlay.dataset.leadsView = view;
      if (!animate || !tl || !gsapInstance) {
        tl?.progress(target);
        // arriving without animation: the flight's reveal cue switches the intro on
        if (view === "intro") setLeadsIntroActive(animate);
        if (animate) busy = false;
        return true;
      }
      // the chip bands keep their pop state across the hand-off, so coming back
      // to the intro doesn't replay it; they simply fly back in with the timeline
      if (view === "intro") setLeadsIntroActive(true);
      busy = true;
      leadsChange = gsapInstance.to(tl, {
        progress: target,
        duration: 1.15,
        ease: "power2.inOut",
        onComplete: () => {
          leadsChange = null;
          busy = false;
        },
      });
      return true;
    }

    /**
     * Deliver faster intro -> showcase, scrubbed like the other hand-offs
     * (0 = intro, 1 = showcase). The copy and the to-do list drift up and
     * dissolve, then the showcase heading arrives from below, followed by the
     * capability tiles one by one and the Noon card. Class names come from
     * AutomateScene.tsx / AutomateShowcase.tsx.
     */
    function getAutomateViewTl(): GsapTimeline | null {
      if (automateViewTl || !gsapInstance) return automateViewTl;
      const gsap = gsapInstance;
      const ov = overlays.get("automate")!;
      const copy = ov.querySelector(".as-copy");
      const media = ov.querySelector('[data-beat="automate-stage"]');
      const head = ov.querySelector(".automate-showcase-head");
      const tiles = ov.querySelectorAll(".automate-tile");
      const card = ov.querySelector(".automate-noon-card");
      const waves = ov.querySelector(".section-waves");
      if (!copy || !media || !head) return null;
      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      tl.fromTo(copy, { y: 0, autoAlpha: 1, filter: "blur(0px)" }, { y: -120, autoAlpha: 0, filter: "blur(8px)", duration: 0.42, ease: "power1.in" }, 0)
        .fromTo(media, { y: 0, autoAlpha: 1, scale: 1 }, { y: -170, autoAlpha: 0, scale: 0.94, duration: 0.46, ease: "power1.in" }, 0.03)
        .fromTo(
          head,
          { y: 110, autoAlpha: 0, filter: "blur(10px)" },
          { y: 0, autoAlpha: 1, filter: "blur(0px)", duration: 0.38, ease: "power2.out" },
          0.48
        );
      if (tiles.length) {
        tl.fromTo(
          tiles,
          { y: 90, autoAlpha: 0, scale: 0.96 },
          { y: 0, autoAlpha: 1, scale: 1, duration: 0.34, ease: "power2.out", stagger: 0.07 },
          0.6
        );
      }
      if (card) tl.fromTo(card, { y: 130, autoAlpha: 0, scale: 0.96 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.42, ease: "power2.out" }, 0.64);
      if (waves) tl.fromTo(waves, { y: 0 }, { y: -70, duration: 1.06 }, 0);
      tl.progress(0);
      automateViewTl = tl;
      return tl;
    }

    function updateAutomateView(animate = false) {
      const overlay = overlays.get("automate")!;
      const stop = stops[selected];
      const view = stop.kind === "chapter" && stop.automateView === "showcase" ? "showcase" : "intro";
      const target = view === "showcase" ? 1 : 0;
      const tl = getAutomateViewTl();
      if (overlay.dataset.automateView === view && !automateChange && (!tl || tl.progress() === target)) {
        if (animate) busy = false;
        return;
      }
      automateChange?.kill();
      automateChange = null;
      overlay.dataset.automateView = view;
      if (view === "intro") setAutomateShowcaseActive(false);
      else setAutomateIntroActive(false);
      if (!animate || !tl || !gsapInstance) {
        tl?.progress(target);
        // arriving without animation: the flight's reveal cue switches the view on
        if (view === "showcase") setAutomateShowcaseActive(animate);
        else setAutomateIntroActive(animate);
        if (animate) busy = false;
        return;
      }
      if (view === "intro") setAutomateIntroActive(true);
      busy = true;
      automateChange = gsapInstance.to(tl, {
        progress: target,
        duration: 1.15,
        ease: "power2.inOut",
        onComplete: () => {
          automateChange = null;
          // the Noon month bars fill once the showcase has landed
          if (view === "showcase") setAutomateShowcaseActive(true);
          busy = false;
        },
      });
    }

    function resetFooterVisuals() {
      footerChange?.kill();
      footerChange = null;
      footerOpen = false;
      const startOverlay = overlays.get("start");
      const startInner = startOverlay?.querySelector<HTMLElement>(".story-inner") ?? null;
      if (footerLayer) {
        if (footerLayer.contains(document.activeElement) && startOverlay) {
          startOverlay.focus({ preventScroll: true });
        }
        footerLayer.hidden = true;
        footerLayer.inert = true;
        delete footerLayer.dataset.open;
      }
      if (gsapInstance) {
        if (footerSheet) gsapInstance.set(footerSheet, { clearProps: "transform" });
        if (footerPanel) gsapInstance.set(footerPanel, { clearProps: "borderTopLeftRadius,borderTopRightRadius" });
      }
      footerBend?.setAttribute("d", BEND_CURVED);
      if (footerPanel) {
        footerPanel.scrollTop = 0;
        const cols = footerPanel.querySelectorAll<HTMLElement>(".site-footer-brand, .site-footer-col");
        if (gsapInstance) {
          gsapInstance.set(footerPanel, { clearProps: "transform,opacity" });
          if (cols.length) gsapInstance.set(cols, { clearProps: "transform,opacity" });
        } else {
          footerPanel.style.removeProperty("transform");
          footerPanel.style.removeProperty("opacity");
          cols.forEach((col) => {
            col.style.removeProperty("transform");
            col.style.removeProperty("opacity");
          });
        }
      }
      if (footerBackdrop) {
        if (gsapInstance) {
          gsapInstance.set(footerBackdrop, { clearProps: "opacity" });
        } else {
          footerBackdrop.style.removeProperty("opacity");
        }
      }
      if (startInner) {
        if (gsapInstance) {
          gsapInstance.set(startInner, { clearProps: "transform,opacity" });
        } else {
          startInner.style.removeProperty("transform");
          startInner.style.removeProperty("opacity");
        }
      }
    }

    function updateFooterView(animate = false) {
      const stop = stops[selected];
      const wantOpen = stop.kind === "chapter" && stop.id === "start" && Boolean(stop.showFooter);
      const startOverlay = overlays.get("start")!;
      const startInner = startOverlay.querySelector<HTMLElement>(".story-inner");

      if (wantOpen === footerOpen && !footerChange) {
        if (animate) busy = false;
        return;
      }

      footerChange?.kill();
      footerChange = null;

      if (wantOpen) {
        footerOpen = true;
        startOverlay.inert = true;
        if (footerLayer) {
          footerLayer.hidden = false;
          footerLayer.inert = false;
          footerLayer.dataset.open = "true";
        }
        if (footerPanel) footerPanel.scrollTop = 0;

        if (!animate || !gsapInstance || !footerPanel) {
          if (gsapInstance && footerPanel) {
            gsapInstance.set(footerSheet ?? footerPanel, { yPercent: 0, y: 0 });
            footerBend?.setAttribute("d", BEND_STRAIGHT);
            if (footerBackdrop) gsapInstance.set(footerBackdrop, { opacity: 1 });
            if (startInner) gsapInstance.set(startInner, { y: -22, scale: 0.98, opacity: 0.48 });
          }
          if (animate) busy = false;
          return;
        }

        busy = true;
        const cols = footerPanel.querySelectorAll<HTMLElement>(".site-footer-brand, .site-footer-col");
        footerChange = gsapInstance.timeline({
          onComplete: () => {
            footerChange = null;
            busy = false;
          },
        });
        if (footerBackdrop) {
          footerChange.fromTo(
            footerBackdrop,
            { opacity: 0 },
            { opacity: 1, duration: 0.36, ease: "power2.out" },
            0
          );
        }
        const radius = getComputedStyle(footerPanel).borderTopLeftRadius;
        const bendEase = "power4.inOut";
        footerChange
          .fromTo(
            footerSheet ?? footerPanel,
            { yPercent: 100, y: bendHeight },
            { yPercent: 0, y: 0, duration: 0.9, ease: bendEase },
            0
          )
          // square while bent (the strip meets it edge to edge), rounded once flat
          .fromTo(
            footerPanel,
            { borderTopLeftRadius: 0, borderTopRightRadius: 0 },
            { borderTopLeftRadius: radius, borderTopRightRadius: radius, duration: 0.4, ease: "power2.out", clearProps: "borderTopLeftRadius,borderTopRightRadius" },
            0.7
          );
        if (footerBend) {
          footerChange.fromTo(
            footerBend,
            { attr: { d: BEND_CURVED } },
            { attr: { d: BEND_STRAIGHT }, duration: 1.05, ease: bendEase },
            0
          );
        }
        if (startInner) {
          footerChange.to(
            startInner,
            { y: -22, scale: 0.98, opacity: 0.48, duration: 0.46, ease: "power2.out" },
            0
          );
        }
        if (cols.length) {
          footerChange.fromTo(
            cols,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: "power3.out", clearProps: "transform,opacity" },
            0.4
          );
        }
        return;
      }

      if (footerLayer?.contains(document.activeElement)) {
        startOverlay.focus({ preventScroll: true });
      }
      footerOpen = false;
      startOverlay.inert = false;

      if (!animate || !gsapInstance || !footerPanel) {
        resetFooterVisuals();
        if (animate) busy = false;
        return;
      }

      busy = true;
      if (footerLayer) {
        footerLayer.inert = true;
        delete footerLayer.dataset.open;
      }
      footerChange = gsapInstance.timeline({
        onComplete: () => {
          footerChange = null;
          if (footerLayer) footerLayer.hidden = true;
          gsapInstance?.set(footerPanel, { clearProps: "transform,opacity,borderTopLeftRadius,borderTopRightRadius" });
          if (footerSheet) gsapInstance?.set(footerSheet, { clearProps: "transform" });
          if (footerBackdrop) gsapInstance?.set(footerBackdrop, { clearProps: "opacity" });
          if (startInner) gsapInstance?.set(startInner, { clearProps: "transform,opacity" });
          busy = false;
        },
      });
      footerChange
        .to(footerPanel, { borderTopLeftRadius: 0, borderTopRightRadius: 0, duration: 0.15, ease: "power2.in" }, 0)
        .to(footerSheet ?? footerPanel, { yPercent: 100, y: bendHeight, duration: 0.65, ease: "power3.in" }, 0);
      if (footerBend) {
        footerChange.to(footerBend, { attr: { d: BEND_CURVED }, duration: 0.6, ease: "power2.in" }, 0);
      }
      if (footerBackdrop) {
        footerChange.to(
          footerBackdrop,
          { opacity: 0, duration: 0.55, ease: "power2.inOut" },
          0
        );
      }
      if (startInner) {
        footerChange.to(
          startInner,
          { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: "power2.out" },
          0
        );
      }
    }

    function closeLayer() {
      if (shown !== "hub") document.dispatchEvent(new CustomEvent("mappy:scene-leave", { detail: { id: shown } }));
      killScrub();
      flight?.kill();
      flight = null;
      resetRise();
      leadsChange?.kill();
      leadsChange = null;
      automateChange?.kill();
      automateChange = null;
      resetFooterVisuals();
      clearLeadTimer();
      setWebsiteCtaActive(false);
      setLeadsIntroActive(false);
      setAutomateIntroActive(false);
      setAutomateShowcaseActive(false);
      if (shown !== "hub") {
        const overlay = overlays.get(shown)!;
        const inner = overlay.querySelector<HTMLElement>(".story-inner");
        overlay.scrollTop = 0;
        overlay.style.overflowY = "";
        overlay.hidden = true;
        overlay.inert = true;
        if (gsapInstance) {
          gsapInstance.set(overlay, { clearProps: "visibility,clipPath,zIndex" });
          if (inner) gsapInstance.set(inner, { clearProps: "visibility,y,opacity" });
        } else {
          overlay.style.removeProperty("visibility");
          overlay.style.removeProperty("clip-path");
          overlay.style.removeProperty("z-index");
          if (inner) {
            inner.style.removeProperty("visibility");
            inner.style.removeProperty("transform");
          }
        }
      }
      solvoOverlay.scrollTop = 0;
      clearSolvoInnerTransform();
      solvoOverlay.inert = false;
      shown = "hub";
      setPhysics(false);
      busy = false;
    }

    function showSelected(instant: boolean, id = chapterOf(stops[selected]), scrubbed = false) {
      if (id === "hub" || id === "solvolab") {
        clearSolvoInnerTransform();
        solvoOverlay.scrollTop = 0;
        solvoOverlay.hidden = false;
        solvoOverlay.inert = false;
        const stop = stops[selected];
        setHubFocus(stop.kind === "hub" ? stop.focusBubble : "website");
        busy = false;
        return;
      }

      if (!gsapInstance) {
        busy = true;
        void loadGsap().then(() => {
          if (!destroyed) showSelected(instant);
        });
        return;
      }

      const gsap = gsapInstance;
      const fromHub = shown === "hub";

      if (fromHub) {
        measure();
      }

      const overlay = overlays.get(id)!;
      const inner = overlay.querySelector<HTMLElement>(".story-inner");
      const destination = destinations.get(id) ?? {
        clip: "inset(42% 20% 42% 52% round 22px)",
        origin: "66% 50%",
      };
      shown = id;
      setHubFocus(id);
      if (id === "website") updateWebsiteView(false);
      if (id === "automate") updateAutomateView(false);
      if (id === "leads") {
        updateLeadsView(false);
        syncLeadCard(false);
      }
      if (id === "start") updateFooterView(false);

      overlay.scrollTop = 0;
      overlay.style.overflowY = "hidden";
      overlay.hidden = false;
      solvoOverlay.inert = true;

      flight = gsap.timeline({
        paused: true,
        defaults: { ease: "power2.inOut" },
        onComplete: () => {
          busy = false;
          overlay.style.overflowY = "";
          overlay.inert = id === "start" && footerOpen;
          setPhysics(id === "clients");
        },
        onReverseComplete: afterReverse,
      });
      const bubble = solvoOverlay.querySelector<HTMLElement>(`[data-hub-bubble="${id}"]`);
      const rise = fromHub && RISE_IDS.has(id) && bubble ? buildRise(flight, overlay, bubble) : false;
      flightIsRise = rise;
      const revealAt = rise ? RISE_REVEAL : 0.54;
      // the scene's intro assembles while the card is still growing
      flight.call(
        () => {
          if (!flight?.reversed() && !(scrub && scrub.target < (flight?.progress() ?? 0))) {
            document.dispatchEvent(new CustomEvent("mappy:scene-arrive", { detail: { id } }));
          }
        },
        [],
        rise ? 0.6 : 0.54
      );
      if (!rise) {
        gsap.set(overlay, { zIndex: 3, visibility: "visible", clipPath: destination.clip });
        gsap.set(solvoInner, { transformOrigin: destination.origin });
        flight
          .fromTo(solvoInner, { scale: 1 }, { scale: 1.12, duration: 0.54 }, 0)
          .fromTo(
            overlay,
            { clipPath: destination.clip },
            { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.54 },
            0
          );
        if (inner) {
          flight.fromTo(
            inner,
            { visibility: "hidden", y: 12 },
            { visibility: "visible", y: 0, duration: 0.24, ease: "power2.out" },
            0.54
          );
        }
      } else if (inner) {
        // the chapter's copy surfaces as the slab's colour skin melts away
        flight.fromTo(
          inner,
          { visibility: "hidden", opacity: 0, y: 18 },
          { visibility: "visible", opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
          0.3
        );
      }
      if (id === "website") {
        const stop = stops[selected];
        if (stop.kind === "chapter" && stop.websiteView === "cta") {
          flight.call(
            () => {
              if (!flight?.reversed()) setWebsiteCtaActive(true);
            },
            [],
            revealAt
          );
        }
      }
      if (id === "leads") {
        const stop = stops[selected];
        if (stop.kind === "chapter" && stop.leadsView !== "deck") {
          flight.call(
            () => {
              if (!flight?.reversed()) setLeadsIntroActive(true);
            },
            [],
            revealAt
          );
        }
      }
      if (id === "automate") {
        const stop = stops[selected];
        flight.call(
          () => {
            if (!flight?.reversed()) {
              if (stop.kind === "chapter" && stop.automateView === "showcase") {
                setAutomateShowcaseActive(true);
              } else {
                setAutomateIntroActive(true);
              }
            }
          },
          [],
          revealAt
        );
      }
      if (id === "clients") {
        flight.call(
          () => {
            if (!flight?.reversed()) setPhysics(true);
          },
          [],
          revealAt
        );
      }
      if (instant) {
        document.dispatchEvent(new CustomEvent("mappy:scene-arrive", { detail: { id, instant: true } }));
        flight.progress(1);
        busy = false;
        overlay.style.overflowY = "";
        overlay.inert = id === "start" && footerOpen;
        if (id === "website") {
          const stop = stops[selected];
          setWebsiteCtaActive(stop.kind === "chapter" && stop.websiteView === "cta");
        }
        if (id === "leads") {
          const stop = stops[selected];
          setLeadsIntroActive(stop.kind === "chapter" && stop.leadsView !== "deck");
        }
        if (id === "automate") {
          const stop = stops[selected];
          const isShowcase = stop.kind === "chapter" && stop.automateView === "showcase";
          setAutomateShowcaseActive(isShowcase);
          setAutomateIntroActive(!isShowcase);
        }
        if (id === "clients") setPhysics(true);
      } else if (scrubbed) {
        // the wheel drives this timeline; keep the hub from snapping back mid-scrub
        busy = true;
        flight.eventCallback("onReverseComplete", null);
      } else {
        busy = true;
        flight.timeScale(1).play();
      }
    }

    function afterReverse() {
      closeLayer();
      showSelected(false);
    }

    /**
     * The slab on the hero card is lying flat (isometric). Map the full-screen
     * chapter overlay onto that slab, then let it stand up and grow into the
     * section. Returns false if there is nothing to measure.
     */
    function buildRise(tl: GsapTimeline, overlay: HTMLElement, bubble: HTMLElement): boolean {
      const hero = solvoInner!;
      const slot = bubble.parentElement;
      const vpRect = viewport!.getBoundingClientRect();
      const W = vpRect.width;
      const H = vpRect.height;
      const side = bubble.offsetWidth;
      if (!slot || !W || !H || !side) return false;
      const Q = Math.min(W, H); // the overlay starts clipped to a centred square
      const ix = (W - Q) / 2;
      const iy = (H - Q) / 2;
      const k0 = side / Q;
      const kMid = Math.min(H * 0.5, W * 0.42) / Q;

      // The slab's centre, from the frame's centre. Hidden, the slab waits in its
      // highlighted pose, so this is exactly where the card has to land.
      const home = { x: 0, y: 0 };
      const locate = () => {
        const scaled = hero.style.transform;
        hero.style.transform = "none"; // the hub sits back a little behind the card
        const r = bubble.getBoundingClientRect();
        hero.style.transform = scaled;
        home.x = r.left + r.width / 2 - vpRect.left - W / 2;
        home.y = r.top + r.height / 2 - vpRect.top - H / 2;
      };
      locate();
      // It may be picked up while unlit, or still easing between highlights: start
      // from that pose and ease into the highlighted one, on the clock, not the wheel.
      const lift = new DOMMatrix(getComputedStyle(bubble).transform).m42;
      const nudge = lift + side * SLAB_LIFT;
      home.y -= nudge;
      const lit = bubble.classList.contains("is-active");
      const pickup = { v: 1 };

      const cs = getComputedStyle(bubble);
      const c1 = cs.getPropertyValue("--c1").trim() || "#F8A6DD";
      const c2 = cs.getPropertyValue("--c2").trim() || "#F062C0";
      const c3 = cs.getPropertyValue("--c3").trim() || "#E0129B";

      // The slab's face, worn by the overlay: colour skin, unlit skin, icon.
      const face = document.createElement("div");
      face.className = "rise-face";
      face.setAttribute("aria-hidden", "true");
      const skin = face.appendChild(document.createElement("div"));
      skin.className = "rise-skin";
      skin.style.background = `linear-gradient(135deg, ${c1} 0%, ${c2} 48%, ${c3} 100%)`;
      const unlit = face.appendChild(document.createElement("div"));
      unlit.className = "rise-unlit";
      const icon = face.appendChild(document.createElement("div"));
      icon.className = "rise-icon";
      const slabIcon = bubble.querySelector<HTMLElement>(".hc-icon");
      const slabSvg = slabIcon?.querySelector("svg");
      if (slabIcon && slabSvg) {
        icon.style.width = `${slabIcon.offsetWidth / k0}px`;
        icon.appendChild(slabSvg.cloneNode(true));
      }
      overlay.appendChild(face);
      if (slabSvg) {
        // the icon may be caught mid-loop: ease every part from there to rest
        const ease = { duration: 350, easing: "ease-out" };
        const from = getComputedStyle(slabSvg);
        icon.firstElementChild!.animate([{ stroke: from.stroke, color: from.color }, {}], ease);
        const parts = icon.querySelectorAll('[class*="i-"]:not(svg)');
        slabSvg.querySelectorAll('[class*="i-"]:not(svg)').forEach((part, n) => {
          const now = getComputedStyle(part);
          parts[n].animate([{ transform: now.transform, translate: now.translate, opacity: now.opacity }, {}], ease);
        });
      }
      // The slab's glow stays on the hub and dims as the card leaves it.
      const glow = slot.appendChild(document.createElement("span"));
      glow.className = "rise-glow";
      glow.setAttribute("aria-hidden", "true");

      const st = { x: 1, y: 1, rx: 60, rz: -45, k: k0, ix, iy, r: 16 / k0, skin: 1, icon: 1, glow: 1 };
      const draw = () => {
        const x = home.x * st.x;
        const y = home.y * st.y + nudge * pickup.v * st.y;
        const settled = st.k >= 0.9999 && Math.abs(x) < 0.01 && Math.abs(y) < 0.01;
        overlay.style.transform = settled
          ? ""
          : `translate3d(${x}px, ${y}px, 0) rotateX(${st.rx}deg) rotateZ(${st.rz}deg) scale(${st.k})`;
        overlay.style.clipPath = `inset(${st.iy}px ${st.ix}px round ${st.r}px)`;
        face.style.inset = `${st.iy}px ${st.ix}px`; // the face always fills the visible part
        face.style.borderRadius = `${st.r}px`;
        face.style.setProperty("--rise-k", String(st.k));
        skin.style.opacity = String(st.skin);
        unlit.style.opacity = String(lit ? 0 : pickup.v * st.skin);
        icon.style.opacity = String(st.icon);
        icon.style.transform = `translate(-50%, -50%) rotate(${-st.rz}deg)`; // upright to the viewer
        glow.style.opacity = String(st.glow * (lit ? 1 : 1 - pickup.v));
      };

      overlay.setAttribute("data-rising", "");
      overlay.style.transformOrigin = "50% 50%";
      overlay.style.zIndex = "3";
      overlay.style.visibility = "visible";
      bubble.style.visibility = "hidden"; // the overlay *is* the slab now
      bubble.style.transition = "none";
      bubble.setAttribute("data-launched", "");
      draw();
      const pickupTween = gsapInstance!.to(pickup, { v: 0, duration: 0.35, ease: "power2.out", onUpdate: draw });
      relocateRise = () => {
        locate();
        draw();
      };
      dropRise = () => {
        pickupTween.kill();
        face.remove();
        glow.remove();
        bubble.removeAttribute("data-launched");
        bubble.style.removeProperty("visibility");
        void bubble.offsetWidth; // take the resting pose before transitions come back
        bubble.style.removeProperty("transition");
      };

      hero.style.transformOrigin = "50% 50%";
      tl.fromTo(
        st,
        { x: 1, y: 1, rx: 60, rz: -45, k: k0, r: 16 / k0 },
        {
          x: 0.55,
          y: 0.35,
          rx: 0,
          rz: 0,
          k: kMid,
          r: 26 / kMid,
          duration: 0.5,
          ease: "sine.inOut",
          onUpdate: draw,
        },
        0
      )
        .fromTo(
          st,
          { x: 0.55, y: 0.35, k: kMid, ix, iy, r: 26 / kMid },
          { x: 0, y: 0, k: 1, ix: 0, iy: 0, r: 0, duration: 0.62, ease: "sine.inOut", onUpdate: draw, immediateRender: false },
          0.5
        )
        // the icon stands up with the card and dissolves into it
        .fromTo(st, { icon: 1 }, { icon: 0, duration: 0.36, ease: "sine.inOut", onUpdate: draw, immediateRender: false }, 0.14)
        .fromTo(st, { glow: 1 }, { glow: 0, duration: 0.3, ease: "sine.inOut", onUpdate: draw, immediateRender: false }, 0)
        // as it stands up the colour thins, so the section shows through the card…
        .fromTo(
          st,
          { skin: 1 },
          { skin: 0.42, duration: 0.3, ease: "power1.inOut", onUpdate: draw, immediateRender: false },
          0.26
        )
        // …and melts away completely as it fills the screen
        .fromTo(
          st,
          { skin: 0.42 },
          { skin: 0, duration: 0.42, ease: "power1.inOut", onUpdate: draw, immediateRender: false },
          0.62
        )
        .fromTo(
          hero,
          { scale: 1, opacity: 1 },
          { scale: 0.94, opacity: 0.5, duration: RISE_REVEAL, ease: "power2.inOut" },
          0
        );
      return true;
    }

    function present() {
      const id = chapterOf(stops[selected]);
      if (shown === "hub") {
        showSelected(false);
        return;
      }
      const outgoing = overlays.get(shown)!;
      if (shown === id) {
        if (id === "website") {
          updateWebsiteView(flight?.progress() === 1);
        } else if (id === "leads") {
          const stop = stops[selected];
          const viewChanged = updateLeadsView(flight?.progress() === 1);
          if (viewChanged) {
            syncLeadCard(false);
          } else if (stop.kind === "chapter" && stop.leadsView === "deck") {
            syncLeadCard(flight?.progress() === 1);
          } else if (flight?.progress() === 1) {
            busy = false;
          }
        } else if (id === "automate") {
          updateAutomateView(flight?.progress() === 1);
        } else if (id === "start") {
          updateFooterView(flight?.progress() === 1);
        }
        if (flight && flight.progress() < 1) {
          busy = true;
          flight.timeScale(1).play();
        } else {
          outgoing.inert = id === "start" && footerOpen;
          if (id !== "website" && id !== "leads" && id !== "automate" && id !== "start") busy = false;
        }
        return;
      }

      if (outgoing.contains(document.activeElement)) {
        solvoOverlay.focus({ preventScroll: true });
      }
      outgoing.inert = true;
      if (shown === "website") setWebsiteCtaActive(false);
      if (shown === "leads") setLeadsIntroActive(false);
      if (shown === "automate") {
        setAutomateIntroActive(false);
        setAutomateShowcaseActive(false);
      }
      if (shown === "clients") setPhysics(false);
      if (shown === "start" && footerOpen) {
        if (footerLayer?.contains(document.activeElement)) {
          solvoOverlay.focus({ preventScroll: true });
        }
        footerOpen = false;
        if (footerLayer) {
          footerLayer.inert = true;
          delete footerLayer.dataset.open;
        }
        footerChange?.kill();
        footerChange = null;
        if (gsapInstance && footerPanel) {
          const startInner = outgoing.querySelector<HTMLElement>(".story-inner");
          footerChange = gsapInstance.timeline({
            onComplete: () => {
              footerChange = null;
              if (footerLayer) footerLayer.hidden = true;
            },
          });
          footerChange.to(footerPanel, { yPercent: 102, opacity: 0.6, duration: 0.26, ease: "power2.inOut" }, 0);
          if (footerBackdrop) {
            footerChange.to(footerBackdrop, { opacity: 0, duration: 0.24, ease: "power2.inOut" }, 0);
          }
          if (startInner) {
            footerChange.to(startInner, { y: 0, scale: 1, opacity: 1, duration: 0.26, ease: "power2.out" }, 0);
          }
        } else {
          resetFooterVisuals();
        }
      }
      if (flight && flight.progress() > 0) {
        busy = true;
        if (flight.progress() === 1) relocateRise?.();
        flight.timeScale(id === "hub" ? 1.1 : 1.4).reverse();
      } else {
        closeLayer();
        showSelected(false);
      }
    }

    function markSelected(index: number, syncHash = true) {
      selected = Math.max(0, Math.min(last, index));
      const stop = stops[selected];
      const railId: ChapterId = stop.kind === "hub" ? "solvolab" : stop.id;
      setRailCurrent(railId);
      setHubFocus(stop.kind === "hub" ? stop.focusBubble : stop.id);
      if (syncHash && window.location.hash !== `#${railId}`) {
        window.history.replaceState(window.history.state, "", `#${railId}`);
      }
      document.dispatchEvent(new CustomEvent("mappy:scenechange", { detail: { id: railId } }));
    }

    function select(index: number, instant = false, syncHash = true) {
      killScrub();
      markSelected(index, syncHash);

      if (instant) {
        websiteChange?.kill();
        websiteChange = null;
        leadsChange?.kill();
        leadsChange = null;
        automateChange?.kill();
        automateChange = null;
        clearLeadTimer();
        closeLayer();
        showSelected(true);
      } else {
        present();
      }
    }

    function goToChapter(id: ChapterId, instant = false) {
      if (window.scrollY > 4) {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
      select(stopIndexForChapter(id), instant);
    }

    const onLeadRequest = (event: Event) => {
      const requested = (event as CustomEvent<{ index: number }>).detail?.index;
      if (typeof requested !== "number" || shown !== "leads" || busy) return;
      const idx = stops.findIndex((s) => s.kind === "chapter" && s.id === "leads" && s.leadIndex === requested);
      if (idx >= 0 && idx !== selected) select(idx);
    };

    const getActiveOverlay = (): HTMLElement =>
      footerOpen && footerPanel
        ? footerPanel
        : shown === "hub"
          ? solvoOverlay
          : (overlays.get(shown) ?? solvoOverlay);

    const isMenuOpen = () => Boolean(document.querySelector('.mnav[data-open="true"]'));

    const canOverlayScrollInDir = (ov: HTMLElement, dir: number): boolean => {
      // single-frame scenes clip their overflow (flying elements, short screens): never scroll them
      const oy = getComputedStyle(ov).overflowY;
      if (oy === "hidden" || oy === "clip") return false;
      if (ov.scrollHeight <= ov.clientHeight + 4) return false;
      const atTop = ov.scrollTop <= 4;
      const atBottom = ov.scrollTop + ov.clientHeight >= ov.scrollHeight - 4;
      return (dir > 0 && !atBottom) || (dir < 0 && !atTop);
    };

    const onWindowScroll = () => {
      if (window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    };

    // ---- scroll-scrubbed transitions ----------------------------------------
    // Work like a ScrollTrigger scrub: wheel distance maps straight onto a
    // timeline's progress. Nothing auto-completes; stop scrolling and the scene
    // holds where it is. Only reaching either end commits.
    //   rise: hub (0) <-> website intro (1), drives `flight`
    //   view: website intro (0) <-> website cta (1), drives `websiteViewTl`
    const SCRUB_SMOOTH = 0.55; // seconds of catch-up, like `scrub: 0.55`
    // about two flicks of a trackpad / a handful of wheel notches end to end
    const scrubDistance = () => Math.min(640, Math.max(380, window.innerHeight * 0.55));
    const WEBSITE_INTRO = 1;
    const WEBSITE_CTA = 2;
    const VIEW_HANDOFF = 0.42; // ≈ where the first view has finished leaving
    const LEADS_INTRO = stops.findIndex((st) => st.kind === "chapter" && st.id === "leads" && st.leadsView === "intro");
    const LEADS_DECK = stops.findIndex((st) => st.kind === "chapter" && st.id === "leads" && st.leadsView === "deck");
    const AUTOMATE_INTRO = stops.findIndex((st) => st.kind === "chapter" && st.id === "automate" && st.automateView === "intro");
    const AUTOMATE_SHOWCASE = stops.findIndex((st) => st.kind === "chapter" && st.id === "automate" && st.automateView === "showcase");

    // Two-view scenes: scroll drives the first view leaving, then the second
    // performs its own arrival (DESIGN.md → Scroll model).
    const HANDOFFS: Handoff[] = [
      {
        id: "website",
        from: WEBSITE_INTRO,
        to: WEBSITE_CTA,
        tl: getWebsiteViewTl,
        busy: () => !!websiteChange,
        commit: (end) => {
          overlays.get("website")!.dataset.websiteView = end === 1 ? "cta" : "intro";
          setWebsiteCtaActive(end === 1);
        },
      },
      {
        id: "leads",
        from: LEADS_INTRO,
        to: LEADS_DECK,
        tl: getLeadsViewTl,
        busy: () => !!leadsChange || leadTimer !== undefined,
        commit: (end) => {
          overlays.get("leads")!.dataset.leadsView = end === 1 ? "deck" : "intro";
          if (end === 1) syncLeadCard(false);
          else setLeadsIntroActive(true);
        },
      },
      {
        id: "automate",
        from: AUTOMATE_INTRO,
        to: AUTOMATE_SHOWCASE,
        tl: getAutomateViewTl,
        busy: () => !!automateChange,
        commit: (end) => {
          overlays.get("automate")!.dataset.automateView = end === 1 ? "showcase" : "intro";
          setAutomateShowcaseActive(end === 1);
          setAutomateIntroActive(end === 0);
        },
      },
    ];

    function finishScrub(end: 0 | 1) {
      const s = scrub;
      if (!s) return;
      killScrub();
      wheelAccum = 0;
      const gesturePeak = wheelChainPeak;
      wheelLockedUntil = 0; // a fresh chain starts with this commit
      lockWheel(performance.now(), 320); // swallow the trackpad's momentum tail
      wheelChainPeak = gesturePeak; // …measured against the swipe that drove the scrub
      const overlay = overlays.get("website")!;
      if (s.kind === "rise") {
        if (end === 1) {
          if (selected !== WEBSITE_INTRO) markSelected(WEBSITE_INTRO);
          flight?.eventCallback("onReverseComplete", afterReverse);
          overlay.style.overflowY = "";
          overlay.inert = false;
          busy = false;
        } else {
          if (selected !== 0) markSelected(0);
          closeLayer();
          showSelected(false);
        }
        return;
      }
      // view hand-off
      const h = s.handoff!;
      const target = end === 1 ? h.to : h.from;
      if (selected !== target) markSelected(target);
      h.commit(end);
      const view = overlays.get(h.id)!;
      view.style.overflowY = "";
      view.inert = false;
      busy = false;
    }

    function beginViewScrub(h: Handoff, origin: 0 | 1, tl: GsapTimeline) {
      const overlay = overlays.get(h.id)!;
      if (overlay.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
      overlay.inert = true;
      overlay.style.overflowY = "hidden";
      busy = true;
      scrub = { kind: "view", handoff: h, origin, target: origin, tl, tween: null };
    }

    /** Returns true when the wheel event drove a scrubbed transition. */
    function handleScrub(dy: number, dir: number, now: number, fresh: boolean): boolean {
      if (!gsapInstance) return false;
      if (!scrub) {
        if (busy || (now < wheelLockedUntil && !fresh)) return false;
        const settledInWebsite =
          shown === "website" && flightIsRise && !!flight && flight.progress() === 1 && !websiteChange;
        // a view hand-off can start once its scene has fully opened
        const handoff = HANDOFFS.find((h) => h.id === shown && (selected === h.from || selected === h.to));
        const viewTl =
          handoff && flight && flight.progress() === 1 && !handoff.busy() ? handoff.tl() : null;

        if (dir > 0 && selected === 0 && shown === "hub") {
          showSelected(false, "website", true);
          if (!flight || !flightIsRise) {
            // nothing to scrub (e.g. the slab isn't measurable): play it normally
            if (flight) {
              flight.eventCallback("onReverseComplete", afterReverse);
              markSelected(WEBSITE_INTRO);
              flight.timeScale(1).play();
            }
            return true;
          }
          scrub = { kind: "rise", origin: 0, target: 0, tl: flight, tween: null };
        } else if (dir < 0 && selected === WEBSITE_INTRO && settledInWebsite && flight) {
          const overlay = overlays.get("website")!;
          if (overlay.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
          overlay.inert = true;
          overlay.style.overflowY = "hidden";
          flight.eventCallback("onReverseComplete", null);
          relocateRise?.();
          busy = true;
          scrub = { kind: "rise", origin: 1, target: 1, tl: flight, tween: null };
        } else if (handoff && viewTl && dir > 0 && selected === handoff.from && viewTl.progress() === 0) {
          beginViewScrub(handoff, 0, viewTl);
        } else if (handoff && viewTl && dir < 0 && selected === handoff.to && viewTl.progress() === 1) {
          beginViewScrub(handoff, 1, viewTl);
        } else {
          return false;
        }
      }

      const s = scrub as typeof scrub | null; // assigned by the branches above
      if (!s) return false;
      if (s.committing) return true;
      s.target = Math.max(0, Math.min(1, s.target + dy / scrubDistance()));

      // View hand-off: the scroll drives the intro leaving; once it's mostly
      // gone, the cta performs its own arrival (text shouldn't hang on the wheel).
      if (s.kind === "view") {
        const end: 0 | 1 | null =
          s.origin === 0 && s.target >= VIEW_HANDOFF ? 1 : s.origin === 1 && s.target <= 1 - VIEW_HANDOFF ? 0 : null;
        if (end !== null) {
          s.committing = true;
          s.target = end;
          s.tween?.kill();
          const remaining = Math.abs(end - s.tl.progress());
          s.tween = gsapInstance.to(s.tl, {
            progress: end,
            duration: 0.45 + remaining * 0.9,
            ease: end === 1 ? "power1.out" : "power2.inOut",
            onComplete: () => finishScrub(end),
          });
          return true;
        }
      }

      const target = s.target;
      s.tween?.kill();
      s.tween = gsapInstance.to(s.tl, {
        progress: target,
        duration: SCRUB_SMOOTH,
        ease: "power2.out",
        onComplete: () => {
          if (target === 1) finishScrub(1);
          else if (target === 0) finishScrub(0);
        },
      });
      return true;
    }

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || isMenuOpen()) return;
      const scale = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? 400 : 1;
      const dy = event.deltaY * scale;
      if (Math.abs(dy) < 1) {
        event.preventDefault();
        return;
      }

      const dir = dy > 0 ? 1 : -1;
      const now = performance.now();
      const mag = Math.abs(dy);
      const lastMag = Math.abs(lastWheelDelta);
      const gap = now - lastWheelTime;

      // track the gesture's shape: re-arm on a pause, a reversal, or the swipe fading
      if (gap > 150 || dir !== lastWheelDir) {
        wheelArmed = true;
        wheelRise = 0;
        wheelTrough = mag;
      } else if (mag < lastMag * 0.92) {
        wheelArmed = true;
        wheelRise = 0;
        wheelTrough = Math.min(wheelTrough, mag);
      } else if (mag > lastMag * 1.12 + 1) {
        wheelRise++;
      }
      // intent: a pause or reversal that isn't a straggling tail event (momentum's
      // last events arrive irregularly but weak), or, once re-armed, deltas
      // climbing well above the trough the tail had sunk to
      const tailLike = mag < 4 || (now < wheelLockedUntil && mag < wheelChainPeak * 0.45);
      const intent =
        ((gap > 150 || dir !== lastWheelDir) && !tailLike) ||
        (wheelArmed && wheelRise >= 2 && mag > wheelTrough * 2.5 + 8);

      if (scrub) {
        // mid-scrub, every wheel tick belongs to the scrub…
        event.preventDefault();
        lastWheelTime = now;
        lastWheelDelta = dy;
        lastWheelDir = dir;
        wheelChainPeak = Math.max(wheelChainPeak, mag);
        if (scrub.committing && intent && mag >= 6) {
          // …except a new swipe while the second view plays itself in: hurry it, then go on
          queueStep(dir, now, mag);
          scrub.tween?.timeScale(2.4);
          return;
        }
        handleScrub(dy, dir, now, false);
        return;
      }

      if (canOverlayScrollInDir(getActiveOverlay(), dir)) {
        return;
      }

      if ((selected === 0 && dir < 0) || (selected === last && dir > 0)) {
        event.preventDefault();
        return;
      }

      event.preventDefault();

      const held = now < wheelLockedUntil;
      if (held) wheelChainPeak = Math.max(wheelChainPeak, Math.abs(dy));
      const capped = held && now - wheelLockAnchor > WHEEL_LOCK_CAP;
      lastWheelTime = now;
      lastWheelDelta = dy;
      lastWheelDir = dir;

      // Gate: decide whether this event is part of a gesture that already moved
      // the story (swallow it) or real intent to move again.
      if (busy) {
        // an animation is playing: momentum belongs to the gesture that started it,
        // but a real new swipe is remembered and performed when the story is free
        wheelAccum = 0;
        lockWheel(now, 140);
        if (intent && mag >= 6) queueStep(dir, now, mag);
        return;
      }
      if (held && !intent) {
        // a dying momentum tail never counts; sustained scrolling (past the cap,
        // still strong relative to the chain's peak) does
        const tail = mag < 4 || mag < wheelChainPeak * 0.45;
        if (tail || !capped) {
          lockWheel(now, 110);
          wheelAccum = 0;
          return;
        }
      }

      if (handleScrub(dy, dir, now, true)) {
        wheelLockedUntil = 0; // the scrub owns the wheel until it commits
        wheelChainPeak = mag;
        disarmWheel();
        queuedStep = null;
        return;
      }

      if (gap > 200 || (wheelAccum !== 0 && Math.sign(wheelAccum) !== dir)) {
        wheelAccum = 0;
      }
      wheelAccum += dy;
      if (Math.abs(wheelAccum) < 24) return;

      wheelAccum = 0;
      takeWheelStep(dir, now, mag);
    };

    function takeWheelStep(dir: number, now: number, mag: number) {
      queuedStep = null;
      wheelLockedUntil = 0; // a fresh chain starts with this step
      lockWheel(now, 260);
      wheelChainPeak = mag;
      disarmWheel();
      select(selected + dir);
    }

    function queueStep(dir: number, now: number, mag: number) {
      queuedStep = { dir, at: now, mag };
      disarmWheel(); // this swipe is spoken for
      if (!queueRaf) queueRaf = requestAnimationFrame(flushQueuedStep);
    }

    function flushQueuedStep() {
      queueRaf = 0;
      const q = queuedStep;
      if (!q || destroyed) return;
      const now = performance.now();
      if (now - q.at > QUEUE_TTL) {
        queuedStep = null;
        return;
      }
      if (busy || scrub) {
        queueRaf = requestAnimationFrame(flushQueuedStep);
        return;
      }
      if ((selected === 0 && q.dir < 0) || (selected === last && q.dir > 0)) {
        queuedStep = null;
        return;
      }
      takeWheelStep(q.dir, now, q.mag);
    }

    let touchState: {
      startX: number;
      startY: number;
      startTime: number;
      decided: "none" | "vertical" | "horizontal";
    } | null = null;

    const onTouchStart = (event: TouchEvent) => {
      if (isMenuOpen() || event.touches.length > 1) {
        touchState = null;
        return;
      }
      if (
        event.target instanceof Element &&
        event.target.closest("input, textarea, select, [contenteditable=true]")
      ) {
        touchState = null;
        return;
      }
      const touch = event.touches[0];
      if (!touch) return;
      touchState = {
        startX: touch.clientX,
        startY: touch.clientY,
        startTime: performance.now(),
        decided: "none",
      };
    };

    const onTouchMove = (event: TouchEvent) => {
      if (!touchState || event.touches.length > 1 || isMenuOpen()) return;
      const touch = event.touches[0];
      if (!touch) return;
      const dx = touch.clientX - touchState.startX;
      const dy = touch.clientY - touchState.startY;

      if (touchState.decided === "none") {
        if (Math.abs(dx) > 10 && Math.abs(dx) >= Math.abs(dy)) {
          touchState.decided = "horizontal";
          return;
        }
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.15) {
          touchState.decided = "vertical";
        }
      }
      if (touchState.decided !== "vertical") return;

      // Swiping finger upward (dy < 0) means navigating down/forward (dir = 1)
      const dir = dy < 0 ? 1 : -1;

      if (canOverlayScrollInDir(getActiveOverlay(), dir)) {
        return;
      }

      if ((selected === 0 && dir < 0) || (selected === last && dir > 0)) {
        if (event.cancelable) event.preventDefault();
        return;
      }

      if (event.cancelable) event.preventDefault();
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (!touchState) return;
      const st = touchState;
      touchState = null;
      if (isMenuOpen()) return;

      const touch = event.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - st.startX;
      const dy = touch.clientY - st.startY;
      const dir = dy < 0 ? 1 : -1;
      const now = performance.now();

      if (canOverlayScrollInDir(getActiveOverlay(), dir)) {
        return;
      }

      if (Math.abs(dy) < 40 || Math.abs(dy) <= Math.abs(dx) * 1.2) return;

      if ((selected === 0 && dir < 0) || (selected === last && dir > 0)) return;
      if (busy || now < wheelLockedUntil) return;

      wheelLockedUntil = 0;
      lockWheel(now, 260);
      select(selected + dir);
    };

    const onTouchCancel = () => {
      touchState = null;
    };

    const onClick = (event: MouseEvent) => {
      const dismissFooter =
        event.target instanceof Element ? event.target.closest<HTMLElement>("[data-footer-dismiss]") : null;
      if (
        dismissFooter &&
        !event.button &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.shiftKey
      ) {
        event.preventDefault();
        if (footerOpen && !busy) {
          select(selected - 1);
        }
        return;
      }

      const openFooter =
        event.target instanceof Element ? event.target.closest<HTMLElement>("[data-footer-open]") : null;
      if (
        openFooter &&
        !event.button &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.shiftKey
      ) {
        event.preventDefault();
        if (!footerOpen && !busy && shown === "start") {
          select(last);
        }
        return;
      }

      const nextCue =
        event.target instanceof Element ? event.target.closest<HTMLElement>("[data-scroll-next]") : null;
      if (
        nextCue &&
        !event.button &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.shiftKey
      ) {
        event.preventDefault();
        if (stops[selected].kind === "hub") {
          select(Math.min(last, selected + 1));
        }
        return;
      }
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-scene]") : null;
      const id = target?.dataset.scene as ChapterId;
      if (!CHAPTER_IDS.includes(id) || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (window.location.hash !== `#${id}`) window.history.pushState(window.history.state, "", `#${id}`);
      goToChapter(id);
    };

    const onHash = () => {
      const id = getHashScene();
      if (!id && window.location.hash) return;
      window.cancelAnimationFrame(hashRaf);
      hashRaf = window.requestAnimationFrame(() => {
        hashRaf = 0;
        goToChapter(id ?? "solvolab", true);
      });
    };

    const onPageKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (isMenuOpen()) return;
      if (event.key === "Escape" && footerOpen && !busy) {
        event.preventDefault();
        select(selected - 1);
        return;
      }
      if (event.key !== "PageDown" && event.key !== "PageUp" && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable=true], .demo-layout")) return;

      const dir = event.key === "PageDown" || event.key === "ArrowDown" ? 1 : -1;
      if (canOverlayScrollInDir(getActiveOverlay(), dir)) return;
      if ((selected === 0 && dir < 0) || (selected === last && dir > 0)) {
        event.preventDefault();
        return;
      }

      event.preventDefault();
      if (busy) return;
      const next = selected + dir;
      if (next >= 0 && next <= last) select(next);
    };

    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = undefined;
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (Math.abs(w - lastW) <= 2 && Math.abs(h - lastH) < 100) return;
        lastW = w;
        lastH = h;
        if (shown === "hub") {
          measure();
        }
      }, 150);
    };

    overlays.forEach((overlay, key) => {
      if (key === "solvolab") {
        overlay.hidden = false;
        overlay.inert = false;
      } else {
        overlay.hidden = true;
        overlay.inert = true;
      }
    });
    if (footerLayer) {
      footerLayer.hidden = true;
      footerLayer.inert = true;
      delete footerLayer.dataset.open;
    }
    measure();
    const initial = getHashScene();
    if (initial) {
      void loadGsap();
      goToChapter(initial, true);
    } else {
      select(0, true, !window.location.hash);
    }

    const warmGsap = () => {
      void loadGsap();
    };
    let idleHandle = 0;
    let idleFallbackTimer = 0;
    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(warmGsap, { timeout: 2000 });
    } else {
      idleFallbackTimer = window.setTimeout(warmGsap, 1500);
    }

    document.addEventListener("click", onClick);
    document.addEventListener("mappy:lead-request", onLeadRequest);
    window.addEventListener("scroll", onWindowScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("wheel", warmGsap, { passive: true, once: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchstart", warmGsap, { passive: true, once: true });
    window.addEventListener("pointerdown", warmGsap, { passive: true, once: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchCancel, { passive: true });
    window.addEventListener("keydown", onPageKey);
    window.addEventListener("keydown", warmGsap, { passive: true, once: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);

    return () => {
      destroyed = true;
      if (idleHandle && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (idleFallbackTimer) window.clearTimeout(idleFallbackTimer);
      document.removeEventListener("click", onClick);
      document.removeEventListener("mappy:lead-request", onLeadRequest);
      window.removeEventListener("scroll", onWindowScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("wheel", warmGsap);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchstart", warmGsap);
      window.removeEventListener("pointerdown", warmGsap);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchCancel);
      window.removeEventListener("keydown", onPageKey);
      window.removeEventListener("keydown", warmGsap);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
      window.clearTimeout(resizeTimer);
      window.cancelAnimationFrame(hashRaf);
      window.cancelAnimationFrame(queueRaf);
      clearLeadTimer();
      websiteChange?.kill();
      leadsChange?.kill();
      automateChange?.kill();
      footerChange?.kill();
      // view hand-offs leave inline hide/blur styles behind; undo them for native flow
      websiteViewTl?.revert();
      leadsViewTl?.revert();
      automateViewTl?.revert();
      closeLayer();
      if (footerLayer) {
        footerLayer.hidden = false;
        footerLayer.inert = false;
        delete footerLayer.dataset.open;
      }
      experience.style.removeProperty("--story-distance");
      setHubFocus(undefined);
      clearSolvoInnerTransform();
      overlays.forEach((overlay) => {
        const inner = overlay.querySelector<HTMLElement>(".story-inner");
        overlay.scrollTop = 0;
        overlay.style.overflowY = "";
        overlay.hidden = false;
        overlay.inert = false;
        delete overlay.dataset.websiteView;
        delete overlay.dataset.leadsView;
        delete overlay.dataset.automateView;
        if (gsapInstance) {
          gsapInstance.set(overlay, { clearProps: "visibility,clipPath,zIndex" });
          if (inner) gsapInstance.set(inner, { clearProps: "visibility,y,transform,transformOrigin" });
        } else {
          overlay.style.removeProperty("visibility");
          overlay.style.removeProperty("clip-path");
          overlay.style.removeProperty("z-index");
          if (inner) {
            inner.style.removeProperty("visibility");
            inner.style.removeProperty("transform");
            inner.style.removeProperty("transform-origin");
          }
        }
      });
      resetClasses();
    };
  };

  const mountMobileCinematic = (): (() => void) => {
    const overlays: Record<ChapterId, HTMLElement> = {} as Record<ChapterId, HTMLElement>;
    CHAPTER_IDS.forEach((id) => {
      const ov = document.querySelector<HTMLElement>(`[data-story-overlay="${id}"]`);
      if (ov) overlays[id] = ov;
    });
    if (CHAPTER_IDS.some((id) => !overlays[id])) return () => { };

    CHAPTER_IDS.forEach((id) => {
      overlays[id].hidden = false;
      overlays[id].inert = false;
    });
    html.classList.add("mobile-cinematic-mode");

    let activeScene: ChapterId = "solvolab";
    let scrollTarget: ChapterId | null = null;
    let rafScroll = 0;
    let rafHash = 0;

    const setActive = (id: ChapterId) => {
      if (activeScene === id) return;
      activeScene = id;
      setRailCurrent(id);
      if (window.location.hash !== `#${id}`) {
        window.history.replaceState(window.history.state, "", `#${id}`);
      }
      document.dispatchEvent(new CustomEvent("mappy:scenechange", { detail: { id } }));
    };

    const updateActive = () => {
      rafScroll = 0;
      const readingLine = window.innerHeight * 0.34;
      const id = CHAPTER_IDS.find((id) => overlays[id].getBoundingClientRect().bottom > readingLine) ?? "start";
      if (scrollTarget && id !== scrollTarget) return;
      scrollTarget = null;
      setActive(id);
    };

    const onScroll = () => {
      if (!rafScroll && !rafHash) rafScroll = window.requestAnimationFrame(updateActive);
    };

    const scrollToScene = (id: ChapterId, behavior: ScrollBehavior = "auto") => {
      scrollTarget = id;
      overlays[id].scrollIntoView({ block: "start", behavior });
      setActive(id);
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-scene]") : null;
      const id = target?.dataset.scene as ChapterId | undefined;
      if (!target || !id || !CHAPTER_IDS.includes(id)) return;
      if (target instanceof HTMLAnchorElement && (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) {
        return;
      }
      e.preventDefault();
      if (window.location.hash !== `#${id}`) {
        window.history.pushState(window.history.state, "", `#${id}`);
      }
      overlays[id].focus({ preventScroll: true });
      scrollToScene(id, mqReduced.matches ? "auto" : "smooth");
    };

    const onHash = () => {
      const id = getHashScene();
      if (!id && window.location.hash) return;
      window.cancelAnimationFrame(rafScroll);
      rafScroll = 0;
      window.cancelAnimationFrame(rafHash);
      rafHash = window.requestAnimationFrame(() => {
        rafHash = 0;
        scrollToScene(id ?? "solvolab");
      });
    };

    const clearTarget = () => {
      if (scrollTarget) {
        scrollTarget = null;
        onScroll();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const ro = new ResizeObserver(onScroll);
    CHAPTER_IDS.forEach((id) => ro.observe(overlays[id]));

    document.addEventListener("click", onClick);
    window.addEventListener("wheel", clearTarget, { passive: true });
    window.addEventListener("touchstart", clearTarget, { passive: true });
    window.addEventListener("keydown", clearTarget);
    window.addEventListener("scrollend", clearTarget);
    window.addEventListener("popstate", onHash);
    window.addEventListener("hashchange", onHash);

    setRailCurrent("solvolab");
    if (getHashScene()) onHash();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro.disconnect();
      document.removeEventListener("click", onClick);
      window.removeEventListener("wheel", clearTarget);
      window.removeEventListener("touchstart", clearTarget);
      window.removeEventListener("keydown", clearTarget);
      window.removeEventListener("scrollend", clearTarget);
      window.removeEventListener("popstate", onHash);
      window.removeEventListener("hashchange", onHash);
      window.cancelAnimationFrame(rafScroll);
      window.cancelAnimationFrame(rafHash);
      resetClasses();
    };
  };

  const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let wasReduced = mqReduced.matches;
  let activeTeardown = !wasReduced ? mountDesktopCinematic() : mountMobileCinematic();

  const onMediaChange = () => {
    const nextReduced = mqReduced.matches;
    if (nextReduced === wasReduced) return;
    const hash = getHashScene();
    activeTeardown();
    if (hash) window.history.replaceState(window.history.state, "", `#${hash}`);
    wasReduced = nextReduced;
    activeTeardown = !wasReduced ? mountDesktopCinematic() : mountMobileCinematic();
  };

  mqReduced.addEventListener("change", onMediaChange);

  return () => {
    mqReduced.removeEventListener("change", onMediaChange);
    activeTeardown();
    html.classList.remove("mappy-solvo-page");
  };
}
