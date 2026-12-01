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
    let websiteChange: GsapTimeline | null = null;
    let leadsChange: GsapTimeline | null = null;
    let automateChange: GsapTimeline | null = null;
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
    let lastWheelTime = 0;
    let lastWheelDelta = 0;
    let lastWheelDir = 0;
    const destinations = new Map<SubChapterId, { clip: string; origin: string }>();

    const footerLayer = document.querySelector<HTMLElement>("[data-home-footer-layer]");
    const footerPanel = footerLayer?.querySelector<HTMLElement>("[data-home-footer]") ?? null;
    const footerBackdrop = footerLayer?.querySelector<HTMLElement>("[data-home-footer-backdrop]") ?? null;

    const clearSolvoInnerTransform = () => {
      solvoInner.style.removeProperty("transform");
      solvoInner.style.removeProperty("transform-origin");
    };

    const clearContentY = (el: HTMLElement) => {
      if (gsapInstance) {
        gsapInstance.set(el, { clearProps: "y" });
      } else {
        el.style.removeProperty("transform");
      }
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
      }, 400);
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

    function updateWebsiteView(animate = false) {
      const overlay = overlays.get("website")!;
      const stop = stops[selected];
      const view = stop.kind === "chapter" && stop.websiteView === "cta" ? "cta" : "intro";
      const content = overlay.querySelector<HTMLElement>(".story-inner")!;
      if (overlay.dataset.websiteView === view && !websiteChange) {
        if (animate) busy = false;
        return;
      }
      websiteChange?.kill();
      websiteChange = null;
      overlay.dataset.websiteView = view;
      if (view === "intro") {
        setWebsiteCtaActive(false);
      }
      if (!animate || !gsapInstance) {
        if (view === "cta" && !animate) setWebsiteCtaActive(false);
        else if (view === "cta") setWebsiteCtaActive(true);
        clearContentY(content);
        if (animate) busy = false;
        return;
      }
      if (view === "cta") {
        setWebsiteCtaActive(true);
      }
      busy = true;
      websiteChange = gsapInstance.timeline({
        onComplete: () => {
          websiteChange = null;
          busy = false;
        },
      });
      websiteChange.fromTo(
        content,
        { y: view === "cta" ? 18 : -18 },
        { y: 0, duration: 0.34, ease: "power2.out", clearProps: "y" }
      );
    }

    function updateLeadsView(animate = false): boolean {
      const overlay = overlays.get("leads")!;
      const stop = stops[selected];
      const view = stop.kind === "chapter" && stop.leadsView === "deck" ? "deck" : "intro";
      const content = overlay.querySelector<HTMLElement>(".story-inner")!;
      if (overlay.dataset.leadsView === view && !leadsChange) {
        return false;
      }
      leadsChange?.kill();
      leadsChange = null;
      clearLeadTimer();
      overlay.dataset.leadsView = view;
      if (view === "deck") {
        setLeadsIntroActive(false);
      }
      if (!animate || !gsapInstance) {
        if (view === "intro" && !animate) setLeadsIntroActive(false);
        else if (view === "intro") setLeadsIntroActive(true);
        clearContentY(content);
        if (animate) busy = false;
        return true;
      }
      if (view === "intro") {
        setLeadsIntroActive(true);
      }
      busy = true;
      leadsChange = gsapInstance.timeline({
        onComplete: () => {
          leadsChange = null;
          busy = false;
        },
      });
      leadsChange.fromTo(
        content,
        { y: view === "deck" ? 18 : -18 },
        { y: 0, duration: 0.34, ease: "power2.out", clearProps: "y" }
      );
      return true;
    }

    function updateAutomateView(animate = false) {
      const overlay = overlays.get("automate")!;
      const stop = stops[selected];
      const view = stop.kind === "chapter" && stop.automateView === "showcase" ? "showcase" : "intro";
      const content = overlay.querySelector<HTMLElement>(".story-inner")!;
      if (overlay.dataset.automateView === view && !automateChange) {
        if (animate) busy = false;
        return;
      }
      automateChange?.kill();
      automateChange = null;
      overlay.dataset.automateView = view;
      if (view === "intro") {
        setAutomateShowcaseActive(false);
      } else {
        setAutomateIntroActive(false);
      }
      if (!animate || !gsapInstance) {
        if (view === "showcase" && !animate) setAutomateShowcaseActive(false);
        else if (view === "showcase") setAutomateShowcaseActive(true);
        if (view === "intro" && !animate) setAutomateIntroActive(false);
        else if (view === "intro") setAutomateIntroActive(true);
        clearContentY(content);
        if (animate) busy = false;
        return;
      }
      if (view === "showcase") {
        setAutomateShowcaseActive(true);
      } else {
        setAutomateIntroActive(true);
      }
      busy = true;
      automateChange = gsapInstance.timeline({
        onComplete: () => {
          automateChange = null;
          busy = false;
        },
      });
      automateChange.fromTo(
        content,
        { y: view === "showcase" ? 18 : -18 },
        { y: 0, duration: 0.34, ease: "power2.out", clearProps: "y" }
      );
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
            gsapInstance.set(footerPanel, { yPercent: 0, opacity: 1 });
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
        footerChange.fromTo(
          footerPanel,
          { yPercent: 100, opacity: 0.85 },
          { yPercent: 0, opacity: 1, duration: 0.48, ease: "power3.out" },
          0
        );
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
            { y: 0, opacity: 1, duration: 0.34, stagger: 0.035, ease: "power2.out", clearProps: "transform,opacity" },
            0.12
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
          gsapInstance?.set(footerPanel, { clearProps: "transform,opacity" });
          if (footerBackdrop) gsapInstance?.set(footerBackdrop, { clearProps: "opacity" });
          if (startInner) gsapInstance?.set(startInner, { clearProps: "transform,opacity" });
          busy = false;
        },
      });
      footerChange.to(
        footerPanel,
        { yPercent: 102, opacity: 0.6, duration: 0.38, ease: "power2.inOut" },
        0
      );
      if (footerBackdrop) {
        footerChange.to(
          footerBackdrop,
          { opacity: 0, duration: 0.3, ease: "power2.inOut" },
          0
        );
      }
      if (startInner) {
        footerChange.to(
          startInner,
          { y: 0, scale: 1, opacity: 1, duration: 0.38, ease: "power2.out" },
          0
        );
      }
    }

    function closeLayer() {
      flight?.kill();
      flight = null;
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
          if (inner) gsapInstance.set(inner, { clearProps: "visibility,y" });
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

    function showSelected(instant: boolean, id = chapterOf(stops[selected])) {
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

      if (shown === "hub") {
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
        onReverseComplete: () => {
          closeLayer();
          showSelected(false);
        },
      });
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
      if (id === "website") {
        const stop = stops[selected];
        if (stop.kind === "chapter" && stop.websiteView === "cta") {
          flight.call(
            () => {
              if (!flight?.reversed()) setWebsiteCtaActive(true);
            },
            [],
            0.54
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
            0.54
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
          0.54
        );
      }
      if (id === "clients") {
        flight.call(
          () => {
            if (!flight?.reversed()) setPhysics(true);
          },
          [],
          0.54
        );
      }
      if (instant) {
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
      } else {
        busy = true;
        flight.timeScale(1).play();
      }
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
        flight.timeScale(id === "hub" ? 1.1 : 1.4).reverse();
      } else {
        closeLayer();
        showSelected(false);
      }
    }

    function select(index: number, instant = false, syncHash = true) {
      selected = Math.max(0, Math.min(last, index));
      const stop = stops[selected];
      const railId: ChapterId = stop.kind === "hub" ? "solvolab" : stop.id;
      setRailCurrent(railId);
      setHubFocus(stop.kind === "hub" ? stop.focusBubble : stop.id);
      if (syncHash && window.location.hash !== `#${railId}`) {
        window.history.replaceState(window.history.state, "", `#${railId}`);
      }
      document.dispatchEvent(new CustomEvent("mappy:scenechange", { detail: { id: railId } }));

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

    const isMenuOpen = () => Boolean(document.querySelector(".mmenu.open"));

    const canOverlayScrollInDir = (ov: HTMLElement, dir: number): boolean => {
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

      if (canOverlayScrollInDir(getActiveOverlay(), dir)) {
        return;
      }

      if ((selected === 0 && dir < 0) || (selected === last && dir > 0)) {
        event.preventDefault();
        return;
      }

      event.preventDefault();

      const gap = now - lastWheelTime;
      const isNewGesture =
        gap > 150 || dir !== lastWheelDir || Math.abs(dy) > Math.abs(lastWheelDelta) + 18;
      lastWheelTime = now;
      lastWheelDelta = dy;
      lastWheelDir = dir;

      if (busy) {
        wheelAccum = 0;
        if (!isNewGesture) wheelLockedUntil = now + 140;
        return;
      }

      if (now < wheelLockedUntil) {
        if (!isNewGesture || gap <= 140) {
          wheelLockedUntil = Math.max(wheelLockedUntil, now + 110);
          wheelAccum = 0;
          return;
        }
      }

      if (gap > 200 || (wheelAccum !== 0 && Math.sign(wheelAccum) !== dir)) {
        wheelAccum = 0;
      }
      wheelAccum += dy;
      if (Math.abs(wheelAccum) < 24) return;

      wheelAccum = 0;
      wheelLockedUntil = now + 260;
      select(selected + dir);
    };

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

      wheelLockedUntil = now + 260;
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
      clearLeadTimer();
      websiteChange?.kill();
      leadsChange?.kill();
      automateChange?.kill();
      footerChange?.kill();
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
