/**
 * Backdrop wave language shared by every home section.
 *
 * The hero (HERO_WAVES, HeroWaves.tsx) is the reference: ribbons of fine lines that enter
 * from an edge, undulate, gather toward a focal point and fade out before
 * they bunch up, with sparks of light travelling along them. Each section
 * reuses that language through a *variant* below, but with its own direction
 * and focal point so no two scenes look the same.
 *
 * Coordinates are in a 1440 x 900 viewBox that covers the scene (waveCanvas.ts draws it).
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
  /** Flip left to right. */
  mirror?: boolean;
  /** Where the colour stops run, [x1, y1, x2, y2]. Default: P0 to P3. */
  gradient?: [number, number, number, number];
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

/* ---------------------------------------------------------------------------
   Variants
   ------------------------------------------------------------------------ */

// Hero, left side: bottom-left edge → top centre. It ends behind the nav bar,
// and the lines fade out before they bunch up.
const HERO_RIBBON: Ribbon = {
  P0: [-90, 610],
  P1: [250, 590],
  P2: [470, 290],
  P3: [722, 8],
  lines: 14,
  width: [318, 18],
  amp: 46,
  freq: 1.15,
  gradient: [0, 760, 720, 8],
  stops: [
    [0, "#FFFFFF", 0.064],
    [0.3, "#FFFFFF", 0.304],
    [0.68, "#FFFFFF", 0.208],
    [0.88, "#FFFFFF", 0],
  ],
  sparkStops: [
    [0, "#D8C4FC", 0],
    [0.3, "#D8C4FC", 1],
    [0.68, "#D8C4FC", 0.8],
    [0.86, "#D8C4FC", 0],
  ],
  sparks: [2, 5, 8, 11],
};

/** Hero: two mirrored ribbons rise from the bottom corners and meet at the top centre. */
export const HERO_WAVES: WaveVariant = {
  speed: 0.00032,
  drift: [24, 16],
  focus: { cx: 720, cy: 20, rx: 440, ry: 200, color: "#FFFFFF", opacity: 0.102 },
  ribbons: [HERO_RIBBON, { ...HERO_RIBBON, mirror: true, gradient: [1440, 760, 720, 8] }],
};

const SPARK_BRIGHT: Stop[] = [
  [0, "#FFFFFF", 0],
  [0.3, "#FFFFFF", 0.34],
  [0.68, "#FFFFFF", 0.272],
  [0.86, "#FFFFFF", 0],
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
  focus: { cx: 1010, cy: 470, rx: 460, ry: 300, color: "#FFFFFF", opacity: 0.05 },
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
        [0, "#FFFFFF", 0.061],
        [0.28, "#FFFFFF", 0.306],
        [0.66, "#FFFFFF", 0.238],
        [0.9, "#FFFFFF", 0],
      ],
      sparkStops: SPARK_BRIGHT,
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
        [0, "#FFFFFF", 0.041],
        [0.32, "#FFFFFF", 0.255],
        [0.7, "#FFFFFF", 0.187],
        [0.9, "#FFFFFF", 0],
      ],
      sparkStops: SPARK_BRIGHT,
      sparks: [4, 8],
    },
  ],
};

const SPARK_WHITE: Stop[] = [
  [0, "#FFFFFF", 0],
  [0.2, "#FFFFFF", 0.323],
  [0.8, "#FFFFFF", 0.323],
  [1, "#FFFFFF", 0],
];

/**
 * Get found — "signals crossing every platform". Unlike the hero (converging
 * up to the top centre) or Website (plugging into the screen), these have no
 * focal point: two horizontal streams run the full width, one above the copy
 * (light, flowing left → right) and one below it (flowing
 * right → left), like the platform chips drifting along two lanes. Each fades
 * in from one edge and out at the other.
 */
export const LEADS_WAVES: WaveVariant = {
  speed: 0.0003,
  drift: [26, 10],
  focus: { cx: 1000, cy: 450, rx: 520, ry: 300, color: "#FFFFFF", opacity: 0 },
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
        [0, "#1A1328", 0],
        [0.16, "#1A1328", 0.21],
        [0.5, "#1A1328", 0.26],
        [0.84, "#1A1328", 0.21],
        [1, "#1A1328", 0],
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
        [0, "#1A1328", 0],
        [0.16, "#1A1328", 0.176],
        [0.5, "#1A1328", 0.231],
        [0.84, "#1A1328", 0.176],
        [1, "#1A1328", 0],
      ],
      sparkStops: SPARK_WHITE,
      sparks: [3, 8],
    },
  ],
};

const SPARK_LILAC: Stop[] = [
  [0, "#1A1328", 0],
  [0.25, "#1A1328", 0.399],
  [0.75, "#1A1328", 0.378],
  [1, "#1A1328", 0],
];

/**
 * Deliver faster — "work runs through on its own". A vertical lane, a
 * direction no other scene uses: routine work pours in from the top edge and
 * disappears behind the to-do list, then leaves "done" out of its bottom and
 * runs off the bottom edge. Incoming and outgoing are the same faint
 * white. The intake narrows into the list, the output
 * fans back out, so the list reads as the machine in the middle.
 */
export const AUTOMATE_WAVES: WaveVariant = {
  speed: 0.00028,
  drift: [14, 22],
  focus: { cx: 985, cy: 458, rx: 520, ry: 360, color: "#FFFFFF", opacity: 0.05 },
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
        [0.18, "#FFFFFF", 0.187],
        [0.6, "#FFFFFF", 0.211],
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
        [0, "#FFFFFF", 0],
        [0.14, "#FFFFFF", 0],
        [0.34, "#FFFFFF", 0.204],
        [0.74, "#FFFFFF", 0.17],
        [1, "#FFFFFF", 0],
      ],
      sparkStops: SPARK_LILAC,
      sparks: [3, 7, 11],
    },
  ],
};

/**
 * Who we work for. Every other scene converges or runs across;
 * this one *diverges*: three ribbons fan out from one point just below the
 * bottom-centre edge to the two upper corners and
 * straight up the middle, like a hand of cards opening. They draw in from that
 * point outward, so the lines open with the cards. Behind the card grid they
 * only show in the gutters, like a pattern on the table.
 */
export const CLIENTS_WAVES: WaveVariant = {
  speed: 0.00024,
  drift: [22, 14],
  focus: { cx: 720, cy: 860, rx: 620, ry: 320, color: "#FFFFFF", opacity: 0 },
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
        [0, "#1A1328", 0],
        [0.16, "#1A1328", 0.252],
        [0.55, "#1A1328", 0.21],
        [0.92, "#1A1328", 0],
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
        [0, "#1A1328", 0],
        [0.18, "#1A1328", 0.189],
        [0.6, "#1A1328", 0.134],
        [0.9, "#1A1328", 0],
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
        [0, "#1A1328", 0],
        [0.16, "#1A1328", 0.252],
        [0.55, "#1A1328", 0.21],
        [0.92, "#1A1328", 0],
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
  focus: { cx: 720, cy: 960, rx: 820, ry: 380, color: "#FFFFFF", opacity: 0.05 },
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
        [0, "#FFFFFF", 0],
        [0.2, "#FFFFFF", 0.17],
        [0.5, "#FFFFFF", 0.238],
        [0.8, "#FFFFFF", 0.17],
        [1, "#FFFFFF", 0],
      ],
      sparkStops: SPARK_BRIGHT,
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
        [0, "#FFFFFF", 0],
        [0.22, "#FFFFFF", 0.187],
        [0.5, "#FFFFFF", 0.255],
        [0.78, "#FFFFFF", 0.187],
        [1, "#FFFFFF", 0],
      ],
      sparkStops: SPARK_BRIGHT,
      sparks: [2, 5, 8],
    },
  ],
};
