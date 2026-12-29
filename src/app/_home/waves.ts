/**
 * Backdrop wave language shared by every home section.
 *
 * The hero (HeroWaves.tsx) is the reference: ribbons of fine lines that enter
 * from an edge, undulate, gather toward a focal point and fade out before
 * they bunch up, with sparks of light travelling along them. Each section
 * reuses that language through a *variant* below, but with its own direction
 * and focal point so no two scenes look the same.
 *
 * Coordinates are in a 1440 x 900 viewBox rendered with `slice`.
 */

export type Pt = [number, number];
export type Stop = [offset: number, color: string, opacity: number];

export type Ribbon = {
  /** Cubic Bézier spine: P0 = where it enters, P3 = the focal point. */
  P0: Pt;
  P1: Pt;
  P2: Pt;
  P3: Pt;
  lines: number;
  /** Ribbon width at the entry edge and at the focal point. */
  width: [start: number, end: number];
  /** Undulation amplitude (px) and frequency (waves along the spine). */
  amp: number;
  freq: number;
  stops: Stop[];
  sparkStops: Stop[];
  /** Which line indices carry a travelling spark. */
  sparks: number[];
};

export type WaveVariant = {
  ribbons: Ribbon[];
  /** Soft glow at the focal point. */
  focus?: { cx: number; cy: number; rx: number; ry: number; color: string; opacity: number };
  /** Phase speed of the undulation (hero: 0.00032). */
  speed: number;
  /** Cursor parallax range in px [x, y] (hero: 24, 16). */
  drift: Pt;
};

export const WAVE_W = 1440;
export const WAVE_H = 900;
const SAMPLES = 34;

const bez = (s: number, a: number, b: number, c: number, d: number) => {
  const u = 1 - s;
  return u * u * u * a + 3 * u * u * s * b + 3 * u * s * s * c + s * s * s * d;
};
const bezD = (s: number, a: number, b: number, c: number, d: number) => {
  const u = 1 - s;
  return 3 * u * u * (b - a) + 6 * u * s * (c - b) + 3 * s * s * (d - c);
};

/** One line of a ribbon at a given phase, as a smooth SVG path. */
export function ribbonLine(r: Ribbon, i: number, phase: number): string {
  const t = r.lines > 1 ? i / (r.lines - 1) : 0.5;
  const pts: Pt[] = [];
  for (let k = 0; k <= SAMPLES; k++) {
    const s = k / SAMPLES;
    const x = bez(s, r.P0[0], r.P1[0], r.P2[0], r.P3[0]);
    const y = bez(s, r.P0[1], r.P1[1], r.P2[1], r.P3[1]);
    const dx = bezD(s, r.P0[0], r.P1[0], r.P2[0], r.P3[0]);
    const dy = bezD(s, r.P0[1], r.P1[1], r.P2[1], r.P3[1]);
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const width = r.width[0] * (1 - s) + r.width[1] * s;
    const amp = r.amp * (1 - s * 0.7);
    const off = (t - 0.5) * width + amp * Math.sin(Math.PI * 2 * r.freq * s + phase + t * 1.7);
    pts.push([x + nx * off, y + ny * off]);
  }
  // Catmull-Rom → cubic Béziers.
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let k = 0; k < pts.length - 1; k++) {
    const p0 = pts[k - 1] ?? pts[k];
    const p1 = pts[k];
    const p2 = pts[k + 1];
    const p3 = pts[k + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/* ---------------------------------------------------------------------------
   Variants
   ------------------------------------------------------------------------ */

const SPARK_PINK: Stop[] = [
  [0, "#FFC9EE", 0],
  [0.3, "#FFC9EE", 1],
  [0.68, "#FFC9EE", 0.8],
  [0.86, "#FFC9EE", 0],
];

/**
 * Website — "every line leads into your site". Where the hero rises from the
 * bottom corners to the top centre, here two ribbons travel *sideways*: one
 * sweeps in low from the left edge, under the copy, the other falls from the
 * top-right corner; both plug into the showcase screen on the right and fade
 * out just before they reach it. Pink-leaning, the Website service tone.
 */
export const WEBSITE_WAVES: WaveVariant = {
  speed: 0.00026,
  drift: [20, 12],
  focus: { cx: 1010, cy: 470, rx: 460, ry: 300, color: "#E0129B", opacity: 0.2 },
  ribbons: [
    {
      P0: [-120, 800],
      P1: [360, 900],
      P2: [700, 560],
      P3: [1000, 480],
      lines: 14,
      width: [320, 30],
      amp: 40,
      freq: 1.05,
      stops: [
        [0, "#7E2CB4", 0.18],
        [0.28, "#B374DE", 0.9],
        [0.66, "#F062C0", 0.7],
        [0.9, "#E0129B", 0],
      ],
      sparkStops: SPARK_PINK,
      sparks: [3, 6, 10],
    },
    {
      P0: [1560, -80],
      P1: [1400, 180],
      P2: [1250, 300],
      P3: [1020, 450],
      lines: 11,
      width: [240, 26],
      amp: 30,
      freq: 0.9,
      stops: [
        [0, "#8D00BA", 0.12],
        [0.32, "#B374DE", 0.75],
        [0.7, "#F062C0", 0.55],
        [0.9, "#E0129B", 0],
      ],
      sparkStops: SPARK_PINK,
      sparks: [4, 8],
    },
  ],
};

const SPARK_WHITE: Stop[] = [
  [0, "#FFFFFF", 0],
  [0.2, "#FFFFFF", 0.95],
  [0.8, "#FFFFFF", 0.95],
  [1, "#FFFFFF", 0],
];

/**
 * Get found — "signals crossing every platform". Unlike the hero (converging
 * up to the top centre) or Website (plugging into the screen), these have no
 * focal point: two horizontal streams run the full width, one above the copy
 * (light, flowing left → right) and one below it (deep plum, flowing
 * right → left), like the platform chips drifting along two lanes. Each fades
 * in from one edge and out at the other.
 */
export const LEADS_WAVES: WaveVariant = {
  speed: 0.0003,
  drift: [26, 10],
  focus: { cx: 1000, cy: 450, rx: 520, ry: 300, color: "#FFFFFF", opacity: 0.12 },
  ribbons: [
    {
      P0: [-120, 250],
      P1: [380, 120],
      P2: [1000, 380],
      P3: [1560, 200],
      lines: 12,
      width: [170, 110],
      amp: 34,
      freq: 1.35,
      stops: [
        [0, "#FFFFFF", 0],
        [0.16, "#FFE3F6", 0.5],
        [0.5, "#FFFFFF", 0.62],
        [0.84, "#FFE3F6", 0.5],
        [1, "#FFFFFF", 0],
      ],
      sparkStops: SPARK_WHITE,
      sparks: [2, 6, 9],
    },
    {
      P0: [1560, 720],
      P1: [1060, 840],
      P2: [420, 560],
      P3: [-120, 700],
      lines: 12,
      width: [190, 120],
      amp: 30,
      freq: 1.2,
      stops: [
        [0, "#3B0D63", 0],
        [0.16, "#4A1275", 0.42],
        [0.5, "#5E1A8C", 0.55],
        [0.84, "#4A1275", 0.42],
        [1, "#3B0D63", 0],
      ],
      sparkStops: SPARK_WHITE,
      sparks: [3, 8],
    },
  ],
};

const SPARK_LILAC: Stop[] = [
  [0, "#FFFFFF", 0],
  [0.25, "#FFFFFF", 0.95],
  [0.75, "#FFE6F7", 0.9],
  [1, "#FFFFFF", 0],
];

/**
 * Deliver faster — "work runs through on its own". A vertical lane, a
 * direction no other scene uses: routine work pours in from the top edge and
 * disappears behind the to-do list, then leaves "done" out of its bottom and
 * runs off the bottom edge. Incoming is light lavender, outgoing is the warmer
 * orchid-pink of a ticked box. The intake narrows into the list, the output
 * fans back out, so the list reads as the machine in the middle.
 */
export const AUTOMATE_WAVES: WaveVariant = {
  speed: 0.00028,
  drift: [14, 22],
  focus: { cx: 985, cy: 458, rx: 520, ry: 360, color: "#FFFFFF", opacity: 0.12 },
  ribbons: [
    {
      // intake: top edge → into the top of the list
      P0: [1010, -90],
      P1: [1050, 90],
      P2: [950, 170],
      P3: [985, 300],
      lines: 13,
      width: [320, 60],
      amp: 34,
      freq: 1.1,
      stops: [
        [0, "#FFFFFF", 0],
        [0.18, "#E6B8FF", 0.55],
        [0.6, "#FFFFFF", 0.62],
        [0.9, "#FFFFFF", 0],
      ],
      sparkStops: SPARK_LILAC,
      sparks: [2, 6, 10],
    },
    {
      // output: out of the bottom of the list → bottom edge
      P0: [985, 610],
      P1: [1015, 730],
      P2: [930, 820],
      P3: [965, 1000],
      lines: 13,
      width: [60, 340],
      amp: 30,
      freq: 1.0,
      stops: [
        [0, "#FFC9EE", 0],
        [0.14, "#FFC9EE", 0],
        [0.34, "#F8A6DD", 0.6],
        [0.74, "#E6B8FF", 0.5],
        [1, "#E6B8FF", 0],
      ],
      sparkStops: SPARK_LILAC,
      sparks: [3, 7, 11],
    },
  ],
};

/**
 * Who we work for — "the deal". Every other scene converges or runs across;
 * this one *diverges*: three ribbons fan out from one point just below the
 * bottom-centre edge (where the deck rises from) to the two upper corners and
 * straight up the middle, like a hand of cards opening. They draw in from that
 * point outward, so the lines open with the deal. Behind the card grid they
 * only show in the gutters, like a pattern on the table.
 */
export const CLIENTS_WAVES: WaveVariant = {
  speed: 0.00024,
  drift: [22, 14],
  focus: { cx: 720, cy: 860, rx: 620, ry: 320, color: "#F062C0", opacity: 0.22 },
  ribbons: [
    {
      // to the upper-left corner
      P0: [700, 960],
      P1: [520, 700],
      P2: [180, 520],
      P3: [-140, 90],
      lines: 12,
      width: [50, 360],
      amp: 30,
      freq: 1.15,
      stops: [
        [0, "#FFC9EE", 0],
        [0.16, "#FFC9EE", 0.6],
        [0.55, "#E6B8FF", 0.5],
        [0.92, "#FFFFFF", 0],
      ],
      sparkStops: SPARK_LILAC,
      sparks: [2, 6, 9],
    },
    {
      // straight up the middle, leaning a touch right
      P0: [720, 960],
      P1: [740, 640],
      P2: [690, 360],
      P3: [760, -120],
      lines: 9,
      width: [40, 260],
      amp: 26,
      freq: 1.0,
      stops: [
        [0, "#FFFFFF", 0],
        [0.18, "#FFE3F6", 0.45],
        [0.6, "#E6B8FF", 0.32],
        [0.9, "#E6B8FF", 0],
      ],
      sparkStops: SPARK_LILAC,
      sparks: [4],
    },
    {
      // to the upper-right corner
      P0: [740, 960],
      P1: [920, 700],
      P2: [1260, 520],
      P3: [1580, 90],
      lines: 12,
      width: [50, 360],
      amp: 30,
      freq: 1.15,
      stops: [
        [0, "#FFC9EE", 0],
        [0.16, "#FFC9EE", 0.6],
        [0.55, "#E6B8FF", 0.5],
        [0.92, "#FFFFFF", 0],
      ],
      sparkStops: SPARK_LILAC,
      sparks: [3, 7, 10],
    },
  ],
};

/**
 * Get your free audit — "afterglow". The closing scene sets like a sun:
 * instead of ribbons travelling to a point, two wide arcs span the whole frame
 * low down, edge to edge, like a horizon line with a glow rising behind it.
 * An outer lilac arch and an inner, warmer pink one; both fade out at the edges
 * and are brightest at the crest. No other scene uses an edge-to-edge arch.
 */
export const START_WAVES: WaveVariant = {
  speed: 0.00022,
  drift: [18, 10],
  focus: { cx: 720, cy: 960, rx: 820, ry: 380, color: "#F40096", opacity: 0.3 },
  ribbons: [
    {
      // outer arch: lilac, crest around y 640
      P0: [-160, 860],
      P1: [300, 520],
      P2: [1140, 520],
      P3: [1600, 860],
      lines: 14,
      width: [200, 200],
      amp: 22,
      freq: 1.6,
      stops: [
        [0, "#B374DE", 0],
        [0.2, "#B374DE", 0.5],
        [0.5, "#E6B8FF", 0.7],
        [0.8, "#B374DE", 0.5],
        [1, "#B374DE", 0],
      ],
      sparkStops: SPARK_PINK,
      sparks: [3, 7, 11],
    },
    {
      // inner arch: warmer, lower, the glow's edge
      P0: [120, 1000],
      P1: [460, 700],
      P2: [980, 700],
      P3: [1320, 1000],
      lines: 11,
      width: [130, 130],
      amp: 18,
      freq: 1.4,
      stops: [
        [0, "#F062C0", 0],
        [0.22, "#F062C0", 0.55],
        [0.5, "#FFC9EE", 0.75],
        [0.78, "#F062C0", 0.55],
        [1, "#F062C0", 0],
      ],
      sparkStops: SPARK_PINK,
      sparks: [2, 5, 8],
    },
  ],
};
