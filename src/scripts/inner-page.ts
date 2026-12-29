import Lenis from "lenis";
import { ScrollTrigger, setupGsap } from "@/lib/gsap";
import { introSeen, onStageReady } from "@/lib/stage";
import { DUR, EASE } from "@/lib/motion";
import { hide, rise } from "@/home/entrances";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/** Everything that moves on inner pages. Runs per page view; all of it is undone before the next page swaps in. */
const gsap = setupGsap();
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

const all = (sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<HTMLElement>(sel));

function smoothScroll() {
  // Follows the wheel closely with a short soft tail. (A timed glide per wheel tick felt heavy.)
  const lenis = new Lenis({ lerp: 0.15 });
  window.__lenis = lenis;
  if (document.querySelector(".site-loader:not([data-landed])") && !introSeen()) lenis.stop(); // the loader starts it when it leaves
  lenis.on("scroll", ScrollTrigger.update);
  const toTop = document.querySelector(".foot-top");
  const goUp = (e: Event) => {
    e.preventDefault();
    lenis.scrollTo(0, { duration: 1, easing: (t) => 1 - Math.pow(1 - t, 4) });
  };
  toTop?.addEventListener("click", goUp);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    toTop?.removeEventListener("click", goUp);
    gsap.ticker.remove(tick);
    lenis.destroy();
    delete window.__lenis;
  };
}

/** Seconds after the page is uncovered. Reads top to bottom, then across to the side panel. */
const HERO = { text: 0.05, action: 0.3, panel: 0.3, rest: 0.45 };

/** Fades elements up into place, then hands `transform` and `transition` back to the stylesheet so hover styles work. */
function arriveUp(tl: gsap.core.Timeline, els: HTMLElement[], at: number) {
  if (!els.length) return;
  gsap.set(els, { transition: "none" }); // CSS transitions on cards and buttons would drag behind the tween
  const end = rise(tl, els, at);
  tl.set(els, { clearProps: "transform,transition" }, end);
  // the accent rule under headings
  const ruled = els.filter((el) => el.matches("h1, h2"));
  if (ruled.length) tl.fromTo(ruled, { "--rule": 0 }, { "--rule": 1, duration: DUR.base, ease: EASE.out, clearProps: "--rule" }, at + 0.25);
}

/** The top of the page, built paused so everything is out of sight before it's uncovered. */
function hero(root: HTMLElement) {
  const tl = gsap.timeline({ paused: true });
  const text = [...all(".eyebrow", root).slice(0, 1), ...all("h1, .lede, .contact-sub", root)];
  const actions = all(".phero-actions > *, .cform > *", root);
  const panels = all(".phero-aside > *, .contact-card", root);
  hide([...text, ...actions, ...panels]);
  arriveUp(tl, text, HERO.text);
  arriveUp(tl, actions, HERO.action);
  arriveUp(tl, panels, HERO.panel);
  return tl;
}

/** Figures count up from zero, each when it comes into view itself: its block may start far above it. */
function countUp(root: HTMLElement, delay: number) {
  for (const out of all("[data-num]", root)) {
    const { pre = "", suf = "", to, dec } = out.dataset;
    const digits = Number(dec);
    const n = { v: 0 };
    const show = () => {
      const value = n.v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
      out.textContent = `${pre}${value}${suf}`;
    };
    show();
    gsap.to(n, {
      v: Number(to),
      duration: 1.5,
      delay,
      ease: "power2.out",
      onUpdate: show,
      scrollTrigger: { trigger: out, start: "top 90%", once: true },
    });
  }
}

/** Case study visual: plays once in view. With reduced motion the finished state stays as served. */
function caseVisual(el: HTMLElement) {
  const tl = gsap.timeline({ delay: 0.3, scrollTrigger: { trigger: el, start: "top 82%", once: true } });
  const kind = el.dataset.viz;

  if (kind === "dots") {
    const dots = el.querySelectorAll(".dots i");
    const counter = el.querySelector<HTMLElement>("[data-count]")!;
    const n = { v: 0 };
    gsap.set(dots, { scale: 0, opacity: 0 });
    counter.textContent = "0";
    tl.to(dots, { scale: 1, opacity: 1, duration: 0.35, stagger: { each: Math.min(0.0045, 2.2 / dots.length) } }, 0).to(
      n,
      {
        v: Number(counter.dataset.count),
        duration: 2.4,
        ease: "none",
        onUpdate: () => { counter.textContent = Math.round(n.v).toLocaleString("en-US"); },
      },
      0,
    );
  } else if (kind === "curve") {
    const line = el.querySelector(".line");
    gsap.set(line, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(el.querySelectorAll(".area, .node, .halo, .tag"), { opacity: 0 });
    tl.to(line, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut" }, 0)
      .to(el.querySelector(".area"), { opacity: 1, duration: 1.4 }, 0.6)
      .to(el.querySelectorAll(".node"), { opacity: 1, duration: 0.5, stagger: 0.6 }, 0.5)
      .to(el.querySelectorAll(".tag"), { opacity: 1, duration: 0.6, stagger: 0.5 }, 0.7);
    const halo = el.querySelector(".halo");
    if (halo) {
      tl.to(halo, { opacity: 1, duration: 0.2 }, 1.9).fromTo(
        halo,
        { attr: { r: 8 } },
        { attr: { r: 22 }, opacity: 0, duration: 1.4, repeat: -1, ease: "power1.out" },
        2,
      );
    }
  } else {
    gsap.set(el.querySelectorAll(".step"), { opacity: 0, y: 16 });
    tl.to(el.querySelectorAll(".step"), { opacity: 1, y: 0, duration: 0.6, stagger: 0.35 }, 0).from(
      el.querySelector(".rail-fill"),
      { scaleX: 0, transformOrigin: "left center", duration: 1.6, ease: "power2.inOut" },
      0.2,
    );
  }
  tl.from(el.querySelectorAll("[data-pop]"), { opacity: 0, y: 14, duration: 0.5, stagger: 0.12 }, 1.2);
}

let undo: (() => void) | null = null;

function enter() {
  if (undo || !document.querySelector(".inner-shell")) return;
  let gone = false;
  const cleanups: (() => void)[] = [];
  const mm = gsap.matchMedia();

  mm.add(MOTION_OK, (context) => {
    cleanups.push(smoothScroll());

    const heroes = all(".phero, .contact-page").map(hero);
    // each block's parts fade up one after another when the block scrolls into view
    const partsOf = (el: HTMLElement) =>
      el.matches('.sec-head, .story, [data-reveal="stagger"]') ? (Array.from(el.children) as HTMLElement[]) : [(el.firstElementChild as HTMLElement | null) ?? el];
    const blocks = [
      ...all(".sec-head, [data-reveal]").map((el) => ({ el, parts: partsOf(el) })),
      ...all("[data-metrics]").map((el) => ({ el, parts: all(".metric", el) })),
      ...all(".legal-box").map((el) => ({ el, parts: [el] })),
    ];
    hide(blocks.flatMap((block) => block.parts));

    /** Runs `play` once when `trigger` scrolls into view; what's already in view waits for the hero. */
    const inView = (trigger: HTMLElement, startedAt: number, play: (delay: number) => void) =>
      ScrollTrigger.create({
        trigger,
        start: "top 86%",
        once: true,
        onEnter: () => context.add(() => play(Math.max(0, HERO.rest - (gsap.ticker.time - startedAt)))),
      });

    const cancel = onStageReady(() => {
      if (gone) return;
      context.add(() => {
        const now = gsap.ticker.time;
        heroes.forEach((tl) => tl.play());
        blocks.forEach(({ el, parts }) =>
          inView(el, now, (delay) => {
            arriveUp(gsap.timeline(), parts, delay);
            countUp(el, delay + 0.1);
          }),
        );
        all("[data-viz]").forEach(caseVisual);
      });
    });
    cleanups.push(cancel);

    return () => cleanups.splice(0).forEach((clean) => clean());
  });

  undo = () => {
    gone = true;
    mm.revert();
  };
}

enter();
document.addEventListener("astro:after-swap", enter);
document.addEventListener("astro:before-swap", () => {
  undo?.();
  undo = null;
});
