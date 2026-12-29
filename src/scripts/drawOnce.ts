import { createWaves, type Box } from "@/home/waveCanvas";
import type { WaveVariant } from "@/home/waves";
import { gsap } from "@/lib/gsap";

/** No drawing until the page has stood still this long (s). */
const SCROLL_QUIET = 0.15;

type Options = {
  /** Text boxes the lines must stay away from. */
  keepClear: () => Box[];
  fadeBottom: boolean;
};

/**
 * An inner page backdrop: when it first comes on screen the lines draw in, one round
 * of sparks travels along them, and they ease to a stop. Then the canvas is swapped
 * for a plain image: a live canvas costs the browser work on every frame, even when
 * nothing on it changes. Nothing is drawn while the page scrolls. With reduced motion
 * it's an image from the start. Returns a function that stops it all.
 */
export function drawOnce(canvas: HTMLCanvasElement, variant: WaveVariant, { keepClear, fadeBottom }: Options) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const section = canvas.parentElement!;
  let waves: ReturnType<typeof createWaves> | null = null;
  let drawIn: gsap.core.Timeline | null = null;
  let sparks: gsap.core.Tween[] = [];
  let image: HTMLImageElement | null = null;
  let bakedWidth = 0;
  let visible = false;
  let drawn = false;
  let scrolling = false;
  let gone = false;
  let pace = 1;

  const drawing = () => Boolean(drawIn?.isActive());
  const busy = () => drawing() || sparks.some((spark) => spark.progress() < 1);

  /** The finished lines as an image, in the canvas's place. */
  const bake = () => {
    if (!waves || image || gone) return;
    sparks.forEach((spark) => spark.kill());
    sparks = [];
    waves.sparks.flat().forEach((spark) => (spark.on = false));
    waves.resize();
    bakedWidth = section.offsetWidth;
    const next = (image = new Image());
    canvas.toBlob(async (blob) => {
      if (!blob || gone || image !== next) return;
      next.src = URL.createObjectURL(blob);
      next.alt = "";
      next.className = canvas.className;
      await next.decode().catch(() => {});
      URL.revokeObjectURL(next.src);
      if (gone || image !== next) return;
      canvas.before(next);
      canvas.style.display = "none"; // measures 0, which frees its bitmap
    });
  };

  const start = () => {
    waves = createWaves(canvas, variant, keepClear, fadeBottom);
    if (still) {
      drawn = true;
      return bake();
    }
    waves.lines.flat().forEach((line) => (line.draw = 0));
    waves.animate(
      () => visible && !scrolling && !image,
      drawing,
      () => {
        pace += ((busy() ? 1 : 0) - pace) * 0.12;
        if (drawn && pace < 0.02) bake();
        return pace;
      },
    );
    drawIn = gsap.timeline({ delay: 0.1 });
    waves.lines.forEach((lines, r) => {
      drawIn!.to(lines, { draw: 1, duration: 1.8, ease: "power3.inOut", stagger: { each: 0.04, from: "center" } }, r * 0.15);
    });
    drawIn.call(() => {
      drawn = true;
      sparks = waves!.launchSparks({ duration: [2.2, 3.2], pause: [0, 0], delay: 0, each: 0.25, once: true });
    });
    if (scrolling) drawIn.pause();
  };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !waves) start();
    if (!visible && drawn) bake();
  });
  io.observe(canvas);

  const quiet = gsap.delayedCall(SCROLL_QUIET, () => {
    scrolling = false;
    drawIn?.resume();
  });
  quiet.pause();
  const onScroll = () => {
    if (image) return;
    scrolling = true;
    drawIn?.pause();
    quiet.restart(true);
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  // A new width moves the text: draw the finished lines again around it.
  const rebake = gsap.delayedCall(0.2, bake).pause();
  const ro = new ResizeObserver(() => {
    if (!image || section.offsetWidth === bakedWidth) return;
    image.remove();
    image = null;
    canvas.style.display = "";
    rebake.restart(true);
  });
  ro.observe(section);

  return () => {
    gone = true;
    io.disconnect();
    ro.disconnect();
    window.removeEventListener("scroll", onScroll);
    quiet.kill();
    rebake.kill();
    drawIn?.kill();
    sparks.forEach((spark) => spark.kill());
    waves?.destroy();
  };
}
