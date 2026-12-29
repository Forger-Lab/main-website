import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { introSeen, markStageReady, rememberIntro } from "@/lib/stage";
import { MARK_CENTER, MARK_DEFS, MARK_PARTS, MARK_VIEWBOX } from "./loaderMark";

/**
 * Intro sequence. Rendered on the server so it covers the page from the very
 * first paint, then GSAP directs it:
 *   orb → arms → satellite dots, turning once as they assemble
 *   → the mark flies into the header logo slot while the dark backdrop clears
 *   and the page starts its own entrance underneath (the nav bar drops in from
 *   above meanwhile)
 *   → the "SOLVOLAB" wordmark slides out from behind the logo while the CTA
 *     arrives on the right → the menu items appear one at a time.
 *
 * It plays once per session: `introSeen` (lib/stage.ts) skips it on later page
 * loads, and it persists across client-side navigation (see layouts/Base.astro).
 */
const ORIGIN = `${MARK_CENTER.x} ${MARK_CENTER.y}`;
const INTRO_SPEED = 1.65;
const FLIGHT_SPEED = 1.8;

export default function SiteLoader() {
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (introSeen()) {
      // Never shown (see styles/globals.css): just take it out of the page.
      const frame = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(frame);
    }

    // Lenis may start after this mounts; it holds itself while the loader is up (see scripts/inner-page.ts)
    window.__lenis?.stop();

    const q = gsap.utils.selector(root);
    const bg = q(".site-loader__bg");
    const glow = q(".site-loader__glow");
    const svg = root.querySelector<SVGSVGElement>(".site-loader__mark")!;
    const spin = q(".ldr-spin");
    const orb = q(".ldr-orb");
    const arms = q(".ldr-arm"); // DOM order: top, bottom-right, left
    const dots = q(".ldr-dot");

    const header = document.querySelector<HTMLElement>(".header");
    const pick = <T extends Element>(sel: string) => header?.querySelector<T>(sel) ?? null;
    // Only animate what's actually displayed at this breakpoint.
    const shown = (el: Element | null): el is HTMLElement => !!el && el.getClientRects().length > 0;
    const bar = pick<HTMLElement>(".bar");
    const headerMark = pick<HTMLElement>(".logo .brand-orig-mark");
    const word = pick<HTMLElement>(".logo .wordmark");
    const wordText = word?.querySelector<HTMLElement>(".wordmark__text") ?? null;
    const navItems = Array.from(header?.querySelectorAll<HTMLElement>("nav .nav-item") ?? []);
    const headerParts = [bar, headerMark, wordText, pick(".bar-cta"), pick(".burger"), ...navItems]
      .filter(Boolean) as HTMLElement[];
    const showHeader = () => gsap.set(headerParts, { opacity: 1 });

    let current: gsap.core.Timeline | null = null;
    // From here the page can be scrolled and clicked; the header is still filling in.
    const release = () => {
      root.dataset.landed = "";
      window.__lenis?.start();
    };
    const finish = () => {
      markStageReady(); // no-op if the flight already cued it
      rememberIntro();
      release();
      setDone(true);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set([orb, arms, dots], { autoAlpha: 1 });
      gsap.set(glow, { opacity: 1 });
      current = gsap
        .timeline({ onComplete: finish })
        .add(showHeader, 0.25)
        .to(root, { autoAlpha: 0, duration: 0.3 }, 0.25);
      return () => {
        current?.kill();
        window.__lenis?.start();
      };
    }

    // ---- Act 1: build the mark ------------------------------------------
    gsap.set(orb, { autoAlpha: 0, scale: 0, svgOrigin: ORIGIN });
    // Each arm grows out of the orb with a little twist.
    gsap.set(arms, { autoAlpha: 0, scale: 0.2, rotation: -35, svgOrigin: ORIGIN });
    gsap.set(dots, { autoAlpha: 0, scale: 0, transformOrigin: "50% 50%" });
    gsap.set(spin, { rotation: 0, svgOrigin: ORIGIN });

    // Played faster than authored (INTRO_SPEED / FLIGHT_SPEED) so the site feels
    // quicker to load; the beats and their spacing stay the same.
    const intro = gsap.timeline({ onComplete: () => land() }).timeScale(INTRO_SPEED);
    current = intro;

    // The beats overlap, and the one full turn runs through all of them, so the
    // mark is whole and level again just as it leaves (about 0.75s).
    gsap.set(glow, { scale: 0.35, opacity: 0 });
    intro
      .to(orb, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "expo.out" }, 0)
      .to(glow, { scale: 1.08, opacity: 1, duration: 1.2, ease: "power2.out" }, 0)
      .to(spin, { rotation: 360, duration: 1.2, ease: "power2.inOut" }, 0)
      // top arm, bottom-right arm, left arm
      .to(arms, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.55, ease: "expo.out", stagger: 0.14 }, 0.15)
      .to(dots, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "expo.out", stagger: 0.06 }, 0.65);

    // ---- Act 2: fly into the header ---------------------------------------
    // Measured only now, after fonts and layout have settled.
    function land() {
      const to = headerMark?.getBoundingClientRect();
      const onScreen = to && to.width > 0 && to.bottom > 0 && to.top < window.innerHeight;

      if (!headerMark || !to || !onScreen) {
        // No header logo to land on (e.g. hidden): just clear the stage.
        current = gsap
          .timeline({ onComplete: finish })
          .add(showHeader)
          .to(svg, { scale: 0.85, autoAlpha: 0, duration: 0.45, ease: "power2.in" })
          .to(glow, { opacity: 0, scale: 1.25, duration: 0.5 }, 0)
          .to(bg, { autoAlpha: 0, duration: 0.6 }, "-=0.2");
        return;
      }

      // Measure everything before anything in the header moves.
      const from = svg.getBoundingClientRect();
      const barRect = bar?.getBoundingClientRect();
      const w = word?.getBoundingClientRect();
      const rightSide = [pick(".bar-cta"), pick(".burger")].filter(shown);
      const menu = navItems.filter(shown);
      const moved = [bar, wordText, ...rightSide, ...menu].filter(Boolean) as HTMLElement[];

      const flight = gsap.timeline({
        onComplete: () => {
          // Hand transforms back to the stylesheet (hover states etc.).
          gsap.set(moved, { clearProps: "x,y,scale,filter" });
          finish();
        },
      });
      flight.timeScale(FLIGHT_SPEED);
      current = flight;

      // The mark glides to the logo slot while the backdrop clears.
      flight
        .to(
          svg,
          {
            x: to.left + to.width / 2 - (from.left + from.width / 2),
            y: to.top + to.height / 2 - (from.top + from.height / 2),
            scale: to.height / from.height,
            duration: 1.15,
            ease: "expo.inOut",
          },
          0,
        )
        .to(bg, { autoAlpha: 0, duration: 0.7, ease: "power2.inOut" }, 0)
        // the afterglow opens out and dissolves as the stage clears
        .to(glow, { scale: 1.35, opacity: 0, duration: 0.8, ease: "power2.out" }, 0);

      // Meanwhile the bar drops in from above the screen, settling before touchdown.
      if (bar && barRect) {
        flight
          .fromTo(bar, { y: -(barRect.bottom + 24) }, { y: 0, duration: 1.05, ease: "power3.out" }, 0.1)
          .to(bar, { opacity: 1, duration: 0.5, ease: "power1.out" }, 0.1);
      }

      // Touchdown: hand over to the real header logo.
      flight.addLabel("land", 1.15).set(headerMark, { opacity: 1 }, "land").set(svg, { autoAlpha: 0 }, "land");
      flight.call(release, undefined, "land");
      // Cue the page's own entrance (e.g. the hero title) as the backdrop clears.
      flight.call(markStageReady, undefined, 0.3);

      // Wordmark slides out from behind the logo's right edge…
      if (word && wordText && w) {
        const gap = Math.max(0, w.left - to.right);
        gsap.set(word, { clipPath: `inset(-50% -20% -50% ${-gap}px)` });
        flight
          .fromTo(
            wordText,
            { x: -(w.width + gap), opacity: 0 },
            { x: 0, opacity: 1, duration: 0.9, ease: "power3.out" },
            "land-=0.05",
          )
          .set(word, { clearProps: "clipPath" });
      }

      // …in step with the CTA (or burger on mobile) arriving on the far right.
      if (rightSide.length) {
        flight.fromTo(
          rightSide,
          { x: 28, scale: 0.94, opacity: 0 },
          { x: 0, scale: 1, opacity: 1, duration: 0.9, ease: "power3.out" },
          "land-=0.05",
        );
      }

      // Then the menu items, one at a time, left to right.
      if (menu.length) {
        flight.fromTo(
          menu,
          { y: -12, opacity: 0, filter: "blur(6px)" },
          { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.75, ease: "power3.out", stagger: 0.09 },
          "land+=0.55",
        );
      }
    }

    return () => {
      current?.kill();
      window.__lenis?.start();
    };
  }, []);

  if (done) return null;

  return (
    <div ref={rootRef} className="site-loader" role="status" aria-label="Loading SolvoLab">
      <div className="site-loader__bg" />
      <div className="site-loader__glow" aria-hidden="true" />
      <svg
        className="site-loader__mark"
        xmlns="http://www.w3.org/2000/svg"
        viewBox={MARK_VIEWBOX}
        fill="none"
        aria-hidden="true"
      >
        <defs dangerouslySetInnerHTML={{ __html: MARK_DEFS }} />
        <g className="ldr-spin">
          <Part className="ldr-arm" html={MARK_PARTS.armTop} />
          <Part className="ldr-arm" html={MARK_PARTS.armBR} />
          <Part className="ldr-arm" html={MARK_PARTS.armL} />
          <Part className="ldr-dot" html={MARK_PARTS.dotL} />
          <Part className="ldr-dot" html={MARK_PARTS.dotR} />
          <Part className="ldr-dot" html={MARK_PARTS.dotB} />
          <Part className="ldr-orb" html={MARK_PARTS.orb} />
        </g>
      </svg>
    </div>
  );
}

// Static, trusted markup generated from our own logo file.
function Part({ className, html }: { className: string; html: string }) {
  return <g className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
