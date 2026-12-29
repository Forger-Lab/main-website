import Lenis from "lenis";
import { ScrollTrigger, setupGsap } from "@/lib/gsap";
import { introSeen, onStageReady } from "@/lib/stage";
import { action, copy, field, hidePanels, label, panel, restoreText, title } from "./entrances";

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
  const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 3) });
  window.__lenis = lenis;
  if (document.querySelector(".site-loader:not([data-landed])") && !introSeen()) lenis.stop(); // the loader starts it when it leaves
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    delete window.__lenis;
  };
}

/** Seconds after the page is uncovered. The page starts empty; the heading leads and panels come last. */
const HERO = { title: 0.1, text: 0.55, action: 1, panel: 0.85, rest: 1.15 };

/** The top of the page, built paused so everything is out of sight before it's uncovered. */
function hero(root: HTMLElement) {
  const tl = gsap.timeline({ paused: true });
  all("h1", root).forEach((el) => title(tl, el, HERO.title));
  all(".eyebrow", root).slice(0, 1).forEach((el) => label(tl, el, HERO.text));
  all(".lede, .contact-sub", root).forEach((el) => copy(tl, el, HERO.text));
  const buttons = all(".phero-actions > *", root);
  if (buttons.length) action(tl, buttons, HERO.action);
  const fields = all(".cform > *", root);
  if (fields.length) field(tl, fields, HERO.text + 0.15);
  const panels = all(".phero-aside > *, .contact-card", root);
  if (panels.length) panel(tl, panels, HERO.panel);
  return tl;
}

/** A label, heading and paragraph further down the page. Split only when it comes into view, at its real width. */
function heading(root: HTMLElement, at: number) {
  const tl = gsap.timeline();
  gsap.set(root, { opacity: 1 });
  all("h2", root).forEach((el) => title(tl, el, at));
  all(".eyebrow", root).forEach((el) => label(tl, el, at + 0.3));
  all(":scope > p, :scope > div:first-child > p", root).forEach((el) => copy(tl, el, at + 0.35));
}

/** Result figures count up from zero as their cards arrive. */
function countUp(root: HTMLElement, delay: number) {
  for (const out of all("[data-num]", root)) {
    const { pre = "", suf = "", to, dec } = out.dataset;
    const digits = Number(dec);
    const n = { v: 0 };
    gsap.to(n, {
      v: Number(to),
      duration: 1.5,
      delay,
      ease: "power2.out",
      onUpdate: () => {
        const value = n.v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
        out.textContent = `${pre}${value}${suf}`;
      },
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
    cleanups.push(smoothScroll(), restoreText);

    const heroes = all(".phero, .contact-page").map(hero);
    const heads = all(".sec-head, .story");
    const groups = all("[data-reveal]").filter((el) => !el.classList.contains("story"));
    const panelsOf = (el: HTMLElement) => (el.dataset.reveal === "stagger" ? Array.from(el.children) : [el.firstElementChild ?? el]);
    const metrics = all("[data-metrics]");
    const legal = all(".legal-box");
    if (heads.length) gsap.set(heads, { opacity: 0 });
    hidePanels([...groups.flatMap(panelsOf), ...metrics.flatMap((el) => all(".metric", el)), ...legal]);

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
        heads.forEach((el) => inView(el, now, (delay) => heading(el, delay)));
        groups.forEach((el) =>
          inView(el, now, (delay) => {
            panel(gsap.timeline(), panelsOf(el), delay);
            all(".panel", el).forEach((box) => heading(box, delay + 0.35));
          }),
        );
        metrics.forEach((el) =>
          inView(el, now, (delay) => {
            panel(gsap.timeline(), all(".metric", el), delay);
            countUp(el, delay + 0.2);
          }),
        );
        legal.forEach((el) => inView(el, now, (delay) => panel(gsap.timeline(), [el], delay)));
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

/** Text is measured line by line, so wait for the fonts (already there on every page after the first). */
function arrive() {
  if (document.fonts.status === "loaded") enter();
  else void document.fonts.ready.then(enter);
}

arrive();
document.addEventListener("astro:after-swap", arrive);
document.addEventListener("astro:before-swap", () => {
  undo?.();
  undo = null;
});
