import { gsap } from "@/lib/gsap";
import { WAVE_H, WAVE_W, type Ribbon, type Stop, type WaveVariant } from "./waves";

/**
 * Draws a WaveVariant on a canvas. (As SVG paths, reshaping the lines every
 * frame took most of the GPU's time and dropped the page to 22-45fps.)
 *
 * The scene components own the choreography: they tween `lines[r][i].draw`
 * (0 → 1, the line drawing in) and `sparks[r][j].at` (0 → 1, along the line).
 */
const SAMPLES = 34;
/**
 * Line width in canvas px. Keep it under 1: Chrome has a fast path for hairlines,
 * and anything wider costs about four times the GPU time. For the same reason the
 * bitmap is sized in CSS px, not device px. The opacity makes up for the design's
 * 1.15px lines.
 */
const STROKE = 0.99;
const STROKE_BOOST = 1.15;
const SPARK_STROKE = 1.8;
const SPARK_LENGTH = 0.045; // share of the line
/** The waves drift slowly: 30fps looks the same as 60 and costs half. */
const FRAME_MS = 1000 / 30;
/** Lines stop this far (px) from text they must keep clear of, after fading out over about twice CLEAR_FADE. */
const CLEAR_PAD = 14;
const CLEAR_FADE = 26;
/** The stencil is all soft edges: a quarter of the size looks the same and is far cheaper to blur. */
const STENCIL_SCALE = 0.25;

/** A box in the canvas's own px. */
export type Box = { x: number; y: number; w: number; h: number };

export type WaveLine = { draw: number };
export type WaveSpark = { at: number; on: boolean };

/** Everything about a line that doesn't change with the phase, per sample. */
type LineShape = { x: Float64Array; y: Float64Array; ax: Float64Array; ay: Float64Array; angle: Float64Array };

const bez = (s: number, a: number, b: number, c: number, d: number) => {
  const u = 1 - s;
  return u * u * u * a + 3 * u * u * s * b + 3 * u * s * s * c + s * s * s * d;
};
const bezD = (s: number, a: number, b: number, c: number, d: number) => {
  const u = 1 - s;
  return 3 * u * u * (b - a) + 6 * u * s * (c - b) + 3 * s * s * (d - c);
};

function lineShape(r: Ribbon, i: number): LineShape {
  const t = r.lines > 1 ? i / (r.lines - 1) : 0.5;
  const make = () => new Float64Array(SAMPLES + 1);
  const shape: LineShape = { x: make(), y: make(), ax: make(), ay: make(), angle: make() };
  const flip = r.mirror ? -1 : 1;
  for (let k = 0; k <= SAMPLES; k++) {
    const s = k / SAMPLES;
    const dx = bezD(s, r.P0[0], r.P1[0], r.P2[0], r.P3[0]);
    const dy = bezD(s, r.P0[1], r.P1[1], r.P2[1], r.P3[1]);
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const spread = (t - 0.5) * (r.width[0] * (1 - s) + r.width[1] * s);
    const amp = r.amp * (1 - s * 0.7);
    const x = bez(s, r.P0[0], r.P1[0], r.P2[0], r.P3[0]) + nx * spread;
    shape.x[k] = r.mirror ? WAVE_W - x : x;
    shape.y[k] = bez(s, r.P0[1], r.P1[1], r.P2[1], r.P3[1]) + ny * spread;
    shape.ax[k] = nx * amp * flip;
    shape.ay[k] = ny * amp;
    shape.angle[k] = Math.PI * 2 * r.freq * s + t * 1.7;
  }
  return shape;
}

const rgba = (hex: string, alpha: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};

/** `keepClear` returns the boxes no line may run behind (text); it's asked again on every resize. `fadeBottom` fades the last 30% out. */
export function createWaves(canvas: HTMLCanvasElement, variant: WaveVariant, keepClear?: () => Box[], fadeBottom = false) {
  const ctx = canvas.getContext("2d");
  const lines: WaveLine[][] = variant.ribbons.map((r) => Array.from({ length: r.lines }, () => ({ draw: 1 })));
  const sparks: WaveSpark[][] = variant.ribbons.map((r) => r.sparks.map(() => ({ at: 0, on: false })));
  const drift = { x: 0, y: 0 };

  const gradient = (r: Ribbon, stops: Stop[]) => {
    const [x1, y1, x2, y2] = r.gradient ?? [...r.P0, ...r.P3];
    const g = ctx!.createLinearGradient(x1, y1, x2, y2);
    stops.forEach(([offset, color, alpha]) => g.addColorStop(offset, rgba(color, alpha)));
    return g;
  };
  const ribbons = ctx
    ? variant.ribbons.map((r) => ({
        stroke: gradient(r, r.stops),
        sparkStroke: gradient(r, r.sparkStops),
        shapes: Array.from({ length: r.lines }, (_, i) => lineShape(r, i)),
        // brighter through the middle of the ribbon
        alphas: Array.from({ length: r.lines }, (_, i) =>
          Math.min(1, STROKE_BOOST * (0.35 + 0.65 * Math.sin(Math.PI * (r.lines > 1 ? i / (r.lines - 1) : 0.5)))),
        ),
      }))
    : [];
  const { focus } = variant;
  let glow: CanvasGradient | null = null;
  if (ctx && focus && focus.opacity > 0) {
    glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, rgba(focus.color, focus.opacity));
    glow.addColorStop(1, rgba(focus.color, 0));
  }

  let phase = 0;
  let scale = 1; // viewBox → CSS px, like preserveAspectRatio="xMidYMid slice"
  let cssW = 0;
  let cssH = 0;
  const px = new Float64Array(SAMPLES + 1);
  const py = new Float64Array(SAMPLES + 1);

  /** Strokes the part of a line between two shares of it (0-1), at the current phase. Catmull-Rom → cubic Béziers. */
  const strokeLine = (shape: LineShape, from: number, to: number) => {
    for (let k = 0; k <= SAMPLES; k++) {
      const wave = Math.sin(shape.angle[k] + phase);
      px[k] = shape.x[k] + shape.ax[k] * wave;
      py[k] = shape.y[k] + shape.ay[k] * wave;
    }
    const start = from * SAMPLES;
    const end = Math.min(1, to) * SAMPLES;
    // A cut between two samples is a short straight piece: the samples are close enough that it doesn't show.
    const cut = (at: number, go: "moveTo" | "lineTo") => {
      const k = Math.min(SAMPLES - 1, Math.floor(at));
      const f = at - k;
      ctx![go](px[k] + (px[k + 1] - px[k]) * f, py[k] + (py[k + 1] - py[k]) * f);
    };
    const first = Math.ceil(start);
    const last = Math.floor(end);
    ctx!.beginPath();
    cut(start, "moveTo");
    if (first <= last) ctx!.lineTo(px[first], py[first]);
    for (let k = first; k < last; k++) {
      const a = Math.max(0, k - 1);
      const b = k + 1;
      const c = Math.min(SAMPLES, k + 2);
      ctx!.bezierCurveTo(
        px[k] + (px[b] - px[a]) / 6,
        py[k] + (py[b] - py[a]) / 6,
        px[b] - (px[c] - px[k]) / 6,
        py[b] - (py[c] - py[k]) / 6,
        px[b],
        py[b],
      );
    }
    if (end > last) cut(end, "lineTo");
    ctx!.stroke();
  };

  // The boxes as a soft stencil, drawn once per size and rubbed out of every frame.
  let stencil: HTMLCanvasElement | null = null;
  const cutStencil = () => {
    const boxes = cssW && cssH ? (keepClear?.() ?? []) : [];
    stencil = boxes.length || (fadeBottom && cssH) ? document.createElement("canvas") : null;
    if (!stencil) return;
    stencil.width = Math.ceil(cssW * STENCIL_SCALE);
    stencil.height = Math.ceil(cssH * STENCIL_SCALE);
    const s = stencil.getContext("2d")!;
    s.scale(STENCIL_SCALE, STENCIL_SCALE);
    if (fadeBottom) {
      const fade = s.createLinearGradient(0, cssH * 0.7, 0, cssH);
      fade.addColorStop(0, "transparent");
      fade.addColorStop(1, "#000");
      s.fillStyle = fade;
      s.fillRect(0, 0, cssW, cssH);
      s.fillStyle = "#000";
    }
    // Only the shadow lands on the canvas: a blur that works in every browser.
    const away = cssW * 2;
    const grow = CLEAR_PAD + CLEAR_FADE;
    s.shadowColor = "#000";
    // shadows ignore the scale
    s.shadowBlur = CLEAR_FADE * 2 * STENCIL_SCALE;
    s.shadowOffsetX = away * STENCIL_SCALE;
    boxes.forEach(({ x, y, w, h }) => s.fillRect(x - grow - away, y - grow, w + grow * 2, h + grow * 2));
  };

  const render = () => {
    if (!ctx || !cssW || !cssH) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(
      scale,
      0,
      0,
      scale,
      (cssW - WAVE_W * scale) / 2 + drift.x * scale,
      (cssH - WAVE_H * scale) / 2 + drift.y * scale,
    );

    if (glow && focus) {
      ctx.save();
      ctx.translate(focus.cx, focus.cy);
      ctx.scale(focus.rx, focus.ry);
      ctx.fillStyle = glow;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }

    ribbons.forEach((ribbon, r) => {
      ctx.strokeStyle = ribbon.stroke;
      ctx.lineWidth = STROKE / scale;
      ctx.lineCap = "butt";
      ribbon.shapes.forEach((shape, i) => {
        const { draw } = lines[r][i];
        if (draw <= 0) return;
        ctx.globalAlpha = ribbon.alphas[i];
        strokeLine(shape, 0, draw);
      });
      ctx.strokeStyle = ribbon.sparkStroke;
      ctx.lineWidth = SPARK_STROKE / scale;
      ctx.lineCap = "round";
      ctx.globalAlpha = 1;
      sparks[r].forEach((spark, j) => {
        if (!spark.on || spark.at >= 1) return;
        strokeLine(ribbon.shapes[variant.ribbons[r].sparks[j]], spark.at, spark.at + SPARK_LENGTH);
      });
    });

    if (stencil) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "destination-out";
      ctx.drawImage(stencil, 0, 0, cssW, cssH);
      ctx.globalCompositeOperation = "source-over";
    }
  };

  /** Matches the bitmap to the element. A hidden scene measures 0, which frees its bitmap. */
  const resize = () => {
    cssW = canvas.clientWidth;
    cssH = canvas.clientHeight;
    scale = Math.max(cssW / WAVE_W, cssH / WAVE_H) || 1;
    if (canvas.width !== cssW || canvas.height !== cssH) {
      canvas.width = cssW;
      canvas.height = cssH;
    }
    cutStencil();
    render();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let stopTicking: (() => void) | null = null;

  return {
    lines,
    sparks,
    /** Measures the element and draws, without waiting for the observer. */
    resize,
    /**
     * Undulate while `active()`. `smooth()` asks for every frame (the draw-in moves fast).
     * `pace()` is asked once per drawn frame: 1 is full speed, 0 is still. Lines that
     * come to rest have one; they skip the cursor drift, which needs constant redrawing.
     */
    animate(active: () => boolean, smooth: () => boolean, pace?: () => number) {
      let waited = 0;
      const tick = (_t: number, dt: number) => {
        if (!active()) return;
        waited += dt;
        if (!smooth() && waited < FRAME_MS - 2) return;
        phase += waited * variant.speed * (pace?.() ?? 1);
        waited = 0;
        render();
      };
      gsap.ticker.add(tick);

      if (pace) {
        stopTicking = () => gsap.ticker.remove(tick);
        return;
      }

      // Cursor drift (opposite the cursor, a few px) for a sense of depth.
      let onMove: ((e: PointerEvent) => void) | null = null;
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const qx = gsap.quickTo(drift, "x", { duration: 1.6, ease: "power3.out" });
        const qy = gsap.quickTo(drift, "y", { duration: 1.6, ease: "power3.out" });
        onMove = (e) => {
          if (!active()) return;
          qx(-(e.clientX / window.innerWidth - 0.5) * variant.drift[0]);
          qy(-(e.clientY / window.innerHeight - 0.5) * variant.drift[1]);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
      }
      stopTicking = () => {
        gsap.ticker.remove(tick);
        if (onMove) window.removeEventListener("pointermove", onMove);
        gsap.killTweensOf(drift);
      };
    },
    /** Sets the sparks travelling, each on its own loop, or for one trip with `once`. */
    launchSparks(opts: { duration: [number, number]; pause: [number, number]; delay: number; each: number; once?: boolean }) {
      return sparks.flat().map((spark, i) => {
        spark.at = 0;
        spark.on = true;
        return gsap.to(spark, {
          at: 1,
          duration: gsap.utils.random(...opts.duration),
          ease: "power1.inOut",
          repeat: opts.once ? 0 : -1,
          repeatDelay: gsap.utils.random(...opts.pause),
          delay: opts.delay + i * opts.each,
        });
      });
    },
    destroy() {
      stopTicking?.();
      ro.disconnect();
    },
  };
}
