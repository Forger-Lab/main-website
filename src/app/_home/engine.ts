import type gsapType from "gsap";
import Lenis from "lenis";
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

  /**
   * Scroll-driven ("Apple-style") story. The page genuinely scrolls: `.map-experience` is one
   * viewport tall per stop and `.map-viewport` is sticky inside it. Scroll position is the single
   * source of truth — the chapter "flight" (bubble → full-screen clip) is scrubbed by it, so input
   * is never blocked and scrolling back simply rewinds. Small in-chapter view swaps are short
   * triggered tweens. Lenis smooths wheel input; a directional snap settles on the nearest stop.
   */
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

    html.classList.add("cinematic-mode");

    type SubChapterId = Exclude<ChapterId, "solvolab">;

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
    type ChapterStop = Extract<StoryStop, { kind: "chapter" }>;

    // Moving to the next chapter (from the hero too), it rises over the current one with its content
    // already in place. Steps inside a chapter swap the view. See SPAN_* for the scroll each costs.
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
    const clampStop = (n: number) => Math.max(0, Math.min(last, n));
    const stopIndexForChapter = (id: ChapterId) => {
      if (id === "solvolab") return 0;
      const idx = stops.findIndex((s) => s.kind === "chapter" && s.id === id);
      return idx >= 0 ? idx : 0;
    };
    const chapterOf = (stop: StoryStop): SubChapterId | "hub" => (stop.kind === "chapter" ? stop.id : "hub");
    /** The stop that defines `id`'s sub-view: the selected one if it belongs to `id`, else the chapter's first. */
    const stopFor = (id: SubChapterId): ChapterStop => {
      const s = stops[selected];
      if (s && s.kind === "chapter" && s.id === id) return s;
      // Not inside this chapter: use its stop nearest the reader, so coming back up into a chapter
      // shows the view they left it on (e.g. the last lead card), not its first view.
      let best = -1;
      stops.forEach((st, k) => {
        if (st.kind === "chapter" && st.id === id && (best < 0 || Math.abs(k - selected) < Math.abs(best - selected))) best = k;
      });
      return stops[best >= 0 ? best : stopIndexForChapter(id)] as ChapterStop;
    };

    /**
     * Steps inside a chapter (website intro -> CTA, lead cards, automation intro -> showcase, footer)
     * swap their view early: a quarter of the way into the step, in either direction.
     *
     * Drift: every view on screen moves gently with the scroll for its whole time on screen (up to
     * DRIFT_PX either side of its rest position, ~7% of scroll speed), so no stretch of scroll is
     * dead. At its own stop a view is exactly in place. Uses the independent `translate` property,
     * so it never fights GSAP's transforms.
     */
    const SWITCH_AT = 0.25;
    const DRIFT_PX = 36;
    const drifting = new Set<HTMLElement>();
    function setDrift(entries: ReadonlyArray<readonly [SubChapterId, number]>) {
      const next = new Map<HTMLElement, number>();
      for (const [id, y] of entries) {
        const inner = overlays.get(id)?.querySelector<HTMLElement>(".story-inner");
        if (inner) next.set(inner, y);
      }
      drifting.forEach((el) => {
        if (!next.has(el)) el.style.removeProperty("translate");
      });
      drifting.clear();
      next.forEach((y, el) => {
        drifting.add(el);
        if (Math.abs(y) < 0.5) el.style.removeProperty("translate");
        else el.style.translate = `0 ${y.toFixed(1)}px`;
      });
    }
    // Stops that share one layout (the lead deck's cards) drift as a single range, so their shared
    // heading never jumps when the card changes. Every other view is its own range.
    const layoutKey = (st: StoryStop) =>
      st.kind === "hub" ? "hub" : `${st.id}:${st.websiteView ?? st.leadsView ?? st.automateView ?? ""}`;
    const startStop = stops.findIndex((st) => st.kind === "chapter" && st.id === "start");
    const rangeOf = stops.map((st, k) => {
      let a = k;
      let b = k;
      while (a > 0 && layoutKey(stops[a - 1]) === layoutKey(st)) a -= 1;
      while (b < last && layoutKey(stops[b + 1]) === layoutKey(st)) b += 1;
      if (st.kind === "chapter" && st.id === "start") return [startStop, startStop] as const; // footer: own motion
      return [a, b] as const;
    });
    /** Drift for chapter `id`, measured across the range of the view it is showing. */
    function driftFor(id: SubChapterId, current: number) {
      let ref = chapterOf(stops[current]) === id ? current : -1;
      if (ref < 0) {
        stops.forEach((st, k) => {
          if (st.kind === "chapter" && st.id === id && (ref < 0 || Math.abs(k - pos) < Math.abs(ref - pos))) ref = k;
        });
      }
      const [a, b] = rangeOf[ref];
      const half = (b - a) / 2 + 1;
      return -DRIFT_PX * Math.max(-1, Math.min(1, (pos - (a + b) / 2) / half));
    }

    let destroyed = false;
    let selected = -1; // discrete stop: Math.round(pos)
    let pos = 0; // continuous position in stop units
    let lastPos = 0; // pos at the previous render, for scroll direction
    let visual: SubChapterId | "hub" = "hub"; // chapter currently drawn over the hub
    let flight: GsapTimeline | null = null; // scrubbed bubble → full-screen flight for `visual`
    let flightProgress = 0;
    let footerChange: GsapTimeline | null = null;
    const viewTweens = new Map<string, GsapTimeline>();
    let websiteCtaActive = false;
    let leadsIntroActive = false;
    let automateIntroActive = false;
    let automateShowcaseActive = false;
    let footerOpen = false;
    let lastLeadIndex = -1;

    const footerLayer = document.querySelector<HTMLElement>("[data-home-footer-layer]");
    const footerPanel = footerLayer?.querySelector<HTMLElement>("[data-home-footer]") ?? null;
    const footerBackdrop = footerLayer?.querySelector<HTMLElement>("[data-home-footer-backdrop]") ?? null;

    // ---------- geometry ----------
    // Scroll distance per step, in viewports. One ordinary trackpad flick is about one viewport.
    // A chapter change is a scroll-scrubbed wipe, so it gets room to play under the hand; a step
    // inside a chapter is a quick view swap, so it costs less and one flick always completes it.
    const SPAN_CHAPTER = 1.25;
    const SPAN_STEP = 1;
    const sameChapter = (k: number) =>
      k >= 0 && k < last && stops[k].kind === "chapter" && chapterOf(stops[k]) === chapterOf(stops[k + 1]);
    const spanVp = stops.slice(0, -1).map((_, k) => (sameChapter(k) ? SPAN_STEP : SPAN_CHAPTER));
    let spanPx: number[] = [];
    let cumPx: number[] = [0];
    let base = 0;
    const layout = () => {
      spanPx = spanVp.map((v) => Math.max(1, window.innerHeight * v));
      cumPx = [0];
      spanPx.forEach((px, k) => cumPx.push(cumPx[k] + px));
      experience.style.setProperty("--story-distance", `${cumPx[last]}px`);
      base = experience.getBoundingClientRect().top + window.scrollY;
    };
    const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
    const posFromScroll = (y: number) => {
      if (y >= maxScroll() - 2) return last;
      const d = y - base;
      if (d <= 0) return 0;
      for (let k = 0; k < last; k++) {
        if (d < cumPx[k + 1]) return k + (d - cumPx[k]) / spanPx[k];
      }
      return last;
    };
    const scrollForPos = (p: number) => {
      const c = Math.max(0, Math.min(last, p));
      const k = Math.min(last - 1, Math.floor(c));
      return Math.round(base + cumPx[k] + (c - k) * spanPx[k]);
    };

    /**
     * Scroll position -> story position, with hold zones (the Apple pattern). Each stop owns a
     * stretch of scroll on either side where nothing moves; the transition to the next stop plays
     * only through the middle of the segment, eased at both ends. Wherever the reader stops, the
     * scene is either fully settled or visibly mid-move under their own hand: nothing snaps.
     */
    const HOLD = 0.09;
    const storyPos = (raw: number) => {
      const i = Math.floor(raw);
      if (i >= last) return last;
      const u = Math.max(0, Math.min(1, (raw - i - HOLD) / (1 - 2 * HOLD)));
      return i + u * u * (3 - 2 * u);
    };

    // ---------- small helpers ----------
    const clearSolvoInnerTransform = () => {
      solvoInner.style.removeProperty("transform");
      solvoInner.style.removeProperty("transform-origin");
      solvoInner.style.removeProperty("opacity");
    };

    function setHubFocus(focusId?: SubChapterId) {
      solvoOverlay.querySelectorAll<HTMLElement>("[data-hub-bubble]").forEach((el) => {
        if (focusId && el.dataset.hubBubble === focusId) el.dataset.nextStep = "true";
        else delete el.dataset.nextStep;
      });
    }

    const emit = (name: string, detail: unknown) => document.dispatchEvent(new CustomEvent(name, { detail }));

    /** Feature flags the chapter components listen to (typing effect, gif start…). */
    function syncFlags() {
      // The view the open chapter is showing. While the next chapter wipes over it, it keeps its
      // effects running until it is fully covered (closeVisual), so nothing resets on screen.
      const here = visual !== "hub" && flightProgress >= 0.7 ? stopFor(visual) : null;
      const next = {
        website: Boolean(here && here.id === "website" && here.websiteView === "cta"),
        leads: Boolean(here && here.id === "leads" && here.leadsView !== "deck"),
        automateIntro: Boolean(here && here.id === "automate" && here.automateView !== "showcase"),
        automateShowcase: Boolean(here && here.id === "automate" && here.automateView === "showcase"),
      };
      if (next.website !== websiteCtaActive) emit("mappy:website-cta-active", { active: (websiteCtaActive = next.website) });
      if (next.leads !== leadsIntroActive) emit("mappy:leads-intro-active", { active: (leadsIntroActive = next.leads) });
      if (next.automateIntro !== automateIntroActive)
        emit("mappy:automate-intro-active", { active: (automateIntroActive = next.automateIntro) });
      if (next.automateShowcase !== automateShowcaseActive)
        emit("mappy:automate-showcase-active", { active: (automateShowcaseActive = next.automateShowcase) });
    }

    // ---------- in-chapter view swaps (short, non-blocking tweens) ----------
    type ViewKey = "websiteView" | "leadsView" | "automateView";
    function swapView(id: SubChapterId, key: ViewKey, view: string, forward: boolean, animate: boolean) {
      const overlay = overlays.get(id)!;
      if (overlay.dataset[key] === view) return;
      overlay.dataset[key] = view;
      const content = overlay.querySelector<HTMLElement>(".story-inner");
      viewTweens.get(id)?.kill();
      viewTweens.delete(id);
      if (!content) return;
      // No extra tween on the swap: the scroll drift already carries the content's motion.
      if (gsapInstance && !animate) gsapInstance.set(content, { clearProps: "y" });
    }

    function syncViews(id: SubChapterId, animate: boolean, forward: boolean) {
      const s = stopFor(id);
      if (id === "website") swapView(id, "websiteView", s.websiteView === "cta" ? "cta" : "intro", forward, animate);
      if (id === "automate")
        swapView(id, "automateView", s.automateView === "showcase" ? "showcase" : "intro", forward, animate);
      if (id === "leads") {
        swapView(id, "leadsView", s.leadsView === "deck" ? "deck" : "intro", forward, animate);
        const idx = typeof s.leadIndex === "number" ? s.leadIndex : 0;
        if (idx !== lastLeadIndex) {
          lastLeadIndex = idx;
          emit("mappy:lead-index", { index: idx });
        }
      }
      if (id === "start") updateFooterView(animate);
    }

    // ---------- footer sheet (last stop) ----------
    function resetFooterVisuals() {
      footerChange?.kill();
      footerChange = null;
      footerOpen = false;
      const startOverlay = overlays.get("start");
      const startInner = startOverlay?.querySelector<HTMLElement>(".story-inner") ?? null;
      if (footerLayer) {
        if (footerLayer.contains(document.activeElement) && startOverlay) startOverlay.focus({ preventScroll: true });
        footerLayer.hidden = true;
        footerLayer.inert = true;
        delete footerLayer.dataset.open;
      }
      const cols = footerPanel?.querySelectorAll<HTMLElement>(".site-footer-brand, .site-footer-col");
      if (footerPanel) footerPanel.scrollTop = 0;
      if (gsapInstance) {
        if (footerPanel) gsapInstance.set(footerPanel, { clearProps: "transform,opacity" });
        if (cols?.length) gsapInstance.set(cols, { clearProps: "transform,opacity" });
        if (footerBackdrop) gsapInstance.set(footerBackdrop, { clearProps: "opacity" });
        if (startInner) gsapInstance.set(startInner, { clearProps: "transform,opacity" });
      }
    }

    function updateFooterView(animate: boolean) {
      const wantOpen = visual === "start" && Boolean(stopFor("start").showFooter);
      if (wantOpen === footerOpen) return;
      const startOverlay = overlays.get("start")!;
      const startInner = startOverlay.querySelector<HTMLElement>(".story-inner");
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
        if (!gsapInstance || !footerPanel) return;
        const gsap = gsapInstance;
        if (!animate) {
          gsap.set(footerPanel, { yPercent: 0, opacity: 1 });
          if (footerBackdrop) gsap.set(footerBackdrop, { opacity: 1 });
          if (startInner) gsap.set(startInner, { y: -22, scale: 0.98, opacity: 0.48 });
          return;
        }
        const cols = footerPanel.querySelectorAll<HTMLElement>(".site-footer-brand, .site-footer-col");
        footerChange = gsap.timeline({ onComplete: () => { footerChange = null; } });
        if (footerBackdrop) footerChange.fromTo(footerBackdrop, { opacity: 0 }, { opacity: 1, duration: 0.36 }, 0);
        footerChange.fromTo(
          footerPanel,
          { yPercent: 100, opacity: 0.85 },
          { yPercent: 0, opacity: 1, duration: 0.48, ease: "power3.out" },
          0
        );
        if (startInner) footerChange.to(startInner, { y: -22, scale: 0.98, opacity: 0.48, duration: 0.46 }, 0);
        if (cols.length) {
          footerChange.fromTo(
            cols,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.34, stagger: 0.035, clearProps: "transform,opacity" },
            0.12
          );
        }
        return;
      }

      if (footerLayer?.contains(document.activeElement)) startOverlay.focus({ preventScroll: true });
      footerOpen = false;
      startOverlay.inert = flightProgress < 0.999;
      if (!animate || !gsapInstance || !footerPanel) {
        resetFooterVisuals();
        return;
      }
      if (footerLayer) {
        footerLayer.inert = true;
        delete footerLayer.dataset.open;
      }
      const gsap = gsapInstance;
      footerChange = gsap.timeline({
        onComplete: () => {
          footerChange = null;
          if (footerLayer) footerLayer.hidden = true;
          gsap.set(footerPanel, { clearProps: "transform,opacity" });
          if (footerBackdrop) gsap.set(footerBackdrop, { clearProps: "opacity" });
          if (startInner) gsap.set(startInner, { clearProps: "transform,opacity" });
        },
      });
      footerChange.to(footerPanel, { yPercent: 102, opacity: 0.6, duration: 0.38, ease: "power2.inOut" }, 0);
      if (footerBackdrop) footerChange.to(footerBackdrop, { opacity: 0, duration: 0.3, ease: "power2.inOut" }, 0);
      if (startInner) footerChange.to(startInner, { y: 0, scale: 1, opacity: 1, duration: 0.38 }, 0);
    }

    // ---------- the scrubbed chapter flight ----------
    function closeVisual() {
      if (visual === "hub") return;
      const id = visual;
      const overlay = overlays.get(id)!;
      const inner = overlay.querySelector<HTMLElement>(".story-inner");
      if (overlay.contains(document.activeElement)) solvoOverlay.focus({ preventScroll: true });
      flight?.progress(0);
      flight?.kill();
      flight = null;
      flightProgress = 0;
      viewTweens.get(id)?.kill();
      viewTweens.delete(id);
      if (id === "start") resetFooterVisuals();
      overlay.scrollTop = 0;
      overlay.style.overflowY = "";
      overlay.hidden = true;
      overlay.inert = true;
      if (gsapInstance) {
        gsapInstance.set(overlay, { clearProps: "visibility,clipPath,zIndex" });
        if (inner) gsapInstance.set(inner, { clearProps: "visibility,opacity,y,transform" });
      }
      clearSolvoInnerTransform();
      solvoOverlay.inert = false;
      visual = "hub";
    }

    /**
     * Hero -> first chapter uses the same move as every chapter change: the chapter rises over the
     * hero with its content already in place (slight parallax), while the hero eases up and dims.
     * Linear here because the scroll position is already eased by storyPos().
     */
    function openVisual(id: SubChapterId) {
      const gsap = gsapInstance!;
      const overlay = overlays.get(id)!;
      const inner = overlay.querySelector<HTMLElement>(".story-inner");
      visual = id;
      syncViews(id, false, true);
      overlay.scrollTop = 0;
      overlay.hidden = false;
      gsap.set(overlay, { zIndex: 3, visibility: "visible", clipPath: "inset(100% 0% 0% 0%)" });
      flight = gsap.timeline({ paused: true, defaults: { ease: "none", duration: 1 } });
      flight
        .fromTo(overlay, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 0)
        .fromTo(solvoInner, { y: 0, opacity: 1 }, { y: -72, opacity: 0.55 }, 0);
      if (inner) flight.fromTo(inner, { autoAlpha: 1, y: 56 }, { autoAlpha: 1, y: 0 }, 0);
    }

    // Chapter -> chapter: the next chapter rises over the current one with its content already in
    // place, so every frame shows real content (no collapse-to-empty-then-open in between).
    let wipeId: SubChapterId | null = null;
    function setWipe(id: SubChapterId | null, e = 0) {
      const gsap = gsapInstance;
      if (wipeId && wipeId !== id) {
        const o = overlays.get(wipeId)!;
        const inn = o.querySelector<HTMLElement>(".story-inner");
        if (wipeId !== visual) {
          o.hidden = true;
          o.inert = true;
        }
        gsap?.set(o, { clearProps: "visibility,clipPath,zIndex" });
        if (inn) gsap?.set(inn, { clearProps: "visibility,opacity,y,transform" });
        wipeId = null;
      }
      if (!id || !gsap) return;
      const o = overlays.get(id)!;
      const inn = o.querySelector<HTMLElement>(".story-inner");
      if (wipeId !== id) {
        wipeId = id;
        syncViews(id, false, true);
        o.scrollTop = 0;
        o.hidden = false;
        o.inert = true;
      }
      gsap.set(o, { zIndex: 4, visibility: "visible", clipPath: `inset(${((1 - e) * 100).toFixed(3)}% 0% 0% 0%)` });
      if (inn) gsap.set(inn, { autoAlpha: 1, y: (1 - e) * 56 });
    }

    /** Draw the chapter for continuous position `p`. Cheap and idempotent: safe to call every frame. */
    function render() {
      const p = storyPos(pos);
      const i = Math.min(last - 1, Math.floor(p));
      const t = p - i;
      const a = chapterOf(stops[i]);
      const b = chapterOf(stops[i + 1]);
      let id: SubChapterId | "hub";
      let progress: number;
      let wipe: { id: SubChapterId; e: number } | null = null;
      if (a === b) {
        id = a;
        progress = 1;
      } else if (a === "hub") {
        id = b;
        progress = t;
      } else {
        // Chapter -> chapter: `a` stays fully open underneath while `b` wipes up over it.
        id = a;
        progress = 1;
        if (t > 0.001 && b !== "hub") wipe = { id: b, e: t };
      }

      const prevSelected = selected;
      // Which stop's view is showing. Inside a chapter: switch a quarter of the way into the step
      // (forwards or backwards). Across chapters: at the middle of the wipe.
      const seg = Math.min(last - 1, Math.floor(pos));
      const frac = pos - seg;
      let nextSelected: number;
      if (pos >= last) {
        nextSelected = last;
      } else if (sameChapter(seg)) {
        // Direction decides the threshold: forwards switch at 25% in, backwards at 25% back. A view
        // only ever changes in the direction of travel, so it can't flicker between the two.
        const dir = Math.sign(pos - lastPos);
        const fwd = frac >= SWITCH_AT ? seg + 1 : seg;
        const back = frac <= 1 - SWITCH_AT ? seg : seg + 1;
        const inSeg = selected === seg || selected === seg + 1;
        if (!inSeg) nextSelected = dir < 0 ? back : fwd;
        else if (dir > 0) nextSelected = Math.max(selected, fwd);
        else if (dir < 0) nextSelected = Math.min(selected, back);
        else nextSelected = selected;
      } else {
        nextSelected = clampStop(Math.round(p));
      }
      lastPos = pos;
      const selectionChanged = nextSelected !== prevSelected;
      if (selectionChanged) {
        selected = nextSelected;
        const stop = stops[selected];
        const railId: ChapterId = stop.kind === "hub" ? "solvolab" : stop.id;
        setRailCurrent(railId);
        setHubFocus(stop.kind === "hub" ? stop.focusBubble : stop.id);
        if (window.location.hash !== `#${railId}`) {
          window.history.replaceState(window.history.state, "", `#${railId}`);
        }
        emit("mappy:scenechange", { id: railId });
      }

      if (!wipe) setWipe(null);
      if (id === "hub" || progress <= 0.001) {
        setDrift([]);
        solvoOverlay.style.removeProperty("visibility");
        closeVisual();
      } else {
        if (!gsapInstance) {
          void loadGsap().then(() => {
            if (!destroyed) render();
          });
          return;
        }
        if (visual !== id) {
          closeVisual();
          openVisual(id);
        } else if (selectionChanged) {
          syncViews(id, flightProgress >= 0.999, nextSelected > prevSelected);
        }
        flight?.progress(progress);
        flightProgress = progress;
        const overlay = overlays.get(id)!;
        const settled = progress >= 0.999;
        overlay.style.overflowY = settled ? "" : "hidden";
        overlay.inert = !settled || Boolean(wipe) || (id === "start" && footerOpen);
        solvoOverlay.inert = true;
        if (wipe) setWipe(wipe.id, wipe.e);
        const drifts: Array<readonly [SubChapterId, number]> = [[id, driftFor(id, nextSelected)]];
        if (wipe) drifts.push([wipe.id, driftFor(wipe.id, nextSelected)]);
        setDrift(drifts);
        // Once a chapter fully covers the hero, stop rendering the hero (and its animation) below it.
        if (settled) solvoOverlay.style.visibility = "hidden";
        else solvoOverlay.style.removeProperty("visibility");
      }
      syncFlags();
    }

    // ---------- scrolling ----------
    const lenis = mqReduced.matches
      ? null
      : new Lenis({ autoRaf: true, allowNestedScroll: true, anchors: false, lerp: 0.085 });
    window.__lenis = lenis ?? undefined;
    if (process.env.NODE_ENV !== "production") {
      // Dev-only probe for scroll tests: the engine's live story position and selected stop.
      (window as unknown as { __story?: object }).__story = {
        get pos() { return pos; },
        get selected() { return selected; },
        scrollFor: (p: number) => scrollForPos(p),
      };
    }
    const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

    const scrollToPos = (p: number, opts: { immediate?: boolean; duration?: number } = {}) => {
      const y = scrollForPos(Math.max(0, Math.min(last, p)));
      if (opts.immediate) {
        if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
        else window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
        pos = posFromScroll(y);
        render();
        return;
      }
      if (lenis) lenis.scrollTo(y, { duration: opts.duration ?? 0.9, easing: easeInOutCubic, force: true });
      else window.scrollTo({ top: y, behavior: "smooth" });
    };

    function goToChapter(id: ChapterId, instant = false) {
      const target = stopIndexForChapter(id);
      if (instant || target === 0 || Math.abs(target - pos) <= 1.5) {
        scrollToPos(target, { immediate: instant || (target === 0 && Math.abs(pos) > 1.5) });
        return;
      }
      // Far jump: cut to the moment the target chapter starts opening from its bubble, then play it in.
      const entry = chapterOf(stops[target - 1]) === "hub" ? target - 1 : target - 0.5;
      scrollToPos(entry, { immediate: true });
      scrollToPos(target, { duration: 0.8 });
    }

    // No snapping. The page goes exactly where the reader puts it, and never moves on its own
    // afterwards; hold zones (see storyPos) make every resting point look deliberate instead.
    const onScroll = () => {
      pos = posFromScroll(window.scrollY);
      render();
    };

    const isMenuOpen = () => Boolean(document.querySelector(".mmenu.open"));
    const getActiveOverlay = (): HTMLElement =>
      footerOpen && footerPanel ? footerPanel : visual === "hub" ? solvoOverlay : overlays.get(visual) ?? solvoOverlay;
    const canScrollInDir = (el: HTMLElement, dir: number) => {
      if (el.scrollHeight <= el.clientHeight + 4) return false;
      return dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 4 : el.scrollTop > 4;
    };

    let keyTarget: number | null = null;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || isMenuOpen()) return;
      if (event.key === "Escape" && footerOpen) {
        event.preventDefault();
        scrollToPos(last - 1, { duration: 0.6 });
        return;
      }
      if (event.key === "Home" || event.key === "End") {
        const t = event.target instanceof Element ? event.target : null;
        if (t?.closest("input, textarea, select, [contenteditable=true]")) return;
        event.preventDefault();
        keyTarget = null;
        goToChapter(event.key === "Home" ? "solvolab" : "start");
        if (event.key === "End") scrollToPos(last, { duration: 0.8 });
        return;
      }
      const space = event.key === " ";
      const fwd = event.key === "PageDown" || event.key === "ArrowDown" || (space && !event.shiftKey);
      const back = event.key === "PageUp" || event.key === "ArrowUp" || (space && event.shiftKey);
      if (!fwd && !back) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("input, textarea, select, [contenteditable=true], .demo-layout")) return;
      if (space && target?.closest("button, a, [role=button]")) return;
      const dir = fwd ? 1 : -1;
      if (canScrollInDir(getActiveOverlay(), dir)) return;
      event.preventDefault();
      // Repeated presses chain off the pending target instead of the not-yet-moved position.
      const from =
        keyTarget !== null && lenis?.isScrolling ? keyTarget : dir > 0 ? Math.floor(pos + 0.001) : Math.ceil(pos - 0.001);
      keyTarget = clampStop(from + dir);
      scrollToPos(keyTarget, { duration: 1 });
    };

    const plainClick = (e: MouseEvent) => !e.button && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey;
    const onClick = (event: MouseEvent) => {
      const el = event.target instanceof Element ? event.target : null;
      if (!el || !plainClick(event)) return;
      if (el.closest("[data-footer-dismiss]")) {
        event.preventDefault();
        if (footerOpen) scrollToPos(last - 1, { duration: 0.6 });
        return;
      }
      if (el.closest("[data-footer-open]")) {
        event.preventDefault();
        scrollToPos(last, { duration: 0.6 });
        return;
      }
      if (el.closest("[data-scroll-next]")) {
        event.preventDefault();
        scrollToPos(1, { duration: 0.9 });
        return;
      }
      const id = el.closest<HTMLElement>("[data-scene]")?.dataset.scene as ChapterId | undefined;
      if (!id || !CHAPTER_IDS.includes(id)) return;
      event.preventDefault();
      if (window.location.hash !== `#${id}`) window.history.pushState(window.history.state, "", `#${id}`);
      goToChapter(id);
    };

    const onLeadRequest = (event: Event) => {
      const requested = (event as CustomEvent<{ index: number }>).detail?.index;
      if (typeof requested !== "number" || visual !== "leads") return;
      const idx = stops.findIndex((s) => s.kind === "chapter" && s.id === "leads" && s.leadIndex === requested);
      if (idx >= 0) scrollToPos(idx, { duration: 0.6 });
    };

    let hashRaf = 0;
    const onHash = () => {
      const id = getHashScene();
      if (!id && window.location.hash) return;
      window.cancelAnimationFrame(hashRaf);
      hashRaf = window.requestAnimationFrame(() => {
        hashRaf = 0;
        goToChapter(id ?? "solvolab", true);
      });
    };

    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        // Ignore mobile URL-bar show/hide; only re-layout on real size changes.
        if (Math.abs(w - lastW) <= 2 && Math.abs(h - lastH) < 100) return;
        lastW = w;
        lastH = h;
        const keep = pos;
        closeVisual(); // rebuild the chapter timeline at the new size on the next render
        layout();
        scrollToPos(keep, { immediate: true });
      }, 150);
    };

    // ---------- boot ----------
    overlays.forEach((overlay, key) => {
      overlay.hidden = key !== "solvolab";
      overlay.inert = key !== "solvolab";
    });
    if (footerLayer) {
      footerLayer.hidden = true;
      footerLayer.inert = true;
      delete footerLayer.dataset.open;
    }
    layout();
    // A link to a chapter (/#leads) lands on it straight away; render() loads GSAP itself if needed.
    const initial = getHashScene();
    if (initial && initial !== "solvolab") {
      goToChapter(initial, true);
    } else {
      pos = posFromScroll(window.scrollY);
      render();
    }

    const warmGsap = () => void loadGsap();
    let idleHandle = 0;
    let idleFallbackTimer = 0;
    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(warmGsap, { timeout: 2000 });
    } else {
      idleFallbackTimer = window.setTimeout(warmGsap, 1500);
    }

    document.addEventListener("click", onClick);
    document.addEventListener("mappy:lead-request", onLeadRequest);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", warmGsap, { passive: true, once: true });
    window.addEventListener("touchstart", warmGsap, { passive: true, once: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);

    return () => {
      destroyed = true;
      setDrift([]);
      solvoOverlay.style.removeProperty("visibility");
      if (idleHandle && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleHandle);
      window.clearTimeout(idleFallbackTimer);
      window.clearTimeout(resizeTimer);
      window.cancelAnimationFrame(hashRaf);
      document.removeEventListener("click", onClick);
      document.removeEventListener("mappy:lead-request", onLeadRequest);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", warmGsap);
      window.removeEventListener("touchstart", warmGsap);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
      lenis?.destroy();
      if (window.__lenis === lenis) delete window.__lenis;
      closeVisual();
      viewTweens.forEach((tl) => tl.kill());
      viewTweens.clear();
      resetFooterVisuals();
      selected = 0;
      syncFlags();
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
          if (inner) gsapInstance.set(inner, { clearProps: "visibility,opacity,y,transform,transformOrigin" });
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
