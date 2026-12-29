import type { Pt, Ribbon, Stop, WaveVariant } from "@/home/waves";

/**
 * Backdrop lines for the inner pages, in the home page's language (home/waves.ts).
 * Every page gets its own path, drawn from what the page says.
 *
 * Heroes are wide and short, so only the middle of the 1440 x 900 box shows
 * (about y 250-650): keep the paths in there.
 */
const WHITE = "#FFFFFF";
const INK = "#1A1328";
const LAVENDER = "#D8C4FC";
const PURPLE = "#5E3FD1";

/** Faded at both ends, `peak` through the middle; `end` is where the last line is gone. */
const fade = (color: string, peak: number, end = 1): Stop[] => [
  [0, color, 0],
  [end * 0.22, color, peak],
  [end * 0.7, color, peak * 0.85],
  [end, color, 0],
];

type Path = [Pt, Pt, Pt, Pt];
type Look = Pick<Ribbon, "lines" | "width" | "amp" | "freq" | "sparks"> & { peak?: number; end?: number };

const ribbon = (tone: "dark" | "light", [P0, P1, P2, P3]: Path, { peak, end, ...look }: Look): Ribbon => ({
  P0,
  P1,
  P2,
  P3,
  ...look,
  stops: tone === "dark" ? fade(WHITE, peak ?? 0.34, end) : fade(INK, peak ?? 0.24, end),
  sparkStops: tone === "dark" ? fade(LAVENDER, 0.9, end) : fade(PURPLE, 0.6, end),
});

const variant = (...ribbons: Ribbon[]): WaveVariant => ({ speed: 0.00026, drift: [20, 12], ribbons });

/** Four disciplines: four thin strands from the left, one connected line by the right. */
const strand = (y: number, bend: number, spark: number) =>
  ribbon("dark", [[-120, y], [420, bend], [820, 450], [1560, 450]], { lines: 6, width: [64, 26], amp: 20, freq: 1.2, sparks: [spark] });

export const INNER_WAVES = {
  /** "Growth is a systems problem": separate streams rise from the lower left and join at the top right. */
  about: variant(
    ribbon("dark", [[-120, 660], [440, 720], [980, 560], [1500, 190]], { lines: 11, width: [150, 34], amp: 24, freq: 1, sparks: [2, 6, 9] }),
    ribbon("dark", [[420, 860], [840, 760], [1220, 560], [1500, 210]], { lines: 11, width: [190, 34], amp: 24, freq: 1, sparks: [4, 8], peak: 0.27 }),
  ),
  services: variant(strand(200, 210, 1), strand(370, 380, 3), strand(540, 530, 2), strand(710, 700, 4)),
  /** "Diagnose before you build": starts tangled, runs out straight. */
  process: variant(
    ribbon("dark", [[-120, 560], [380, 640], [860, 420], [1560, 300]], { lines: 18, width: [260, 90], amp: 92, freq: 2.3, sparks: [3, 8, 13] }),
  ),
  /** "Measurable outcomes": a growth curve, flat and then climbing. */
  work: variant(
    ribbon("dark", [[-120, 640], [760, 660], [1120, 590], [1440, 120]], { lines: 16, width: [90, 260], amp: 24, freq: 1.3, sparks: [3, 7, 12] }),
  ),
  /** A service: falls from the top right, past the diagram, and runs on under the copy. */
  service: variant(
    ribbon("light", [[1560, 170], [1180, 260], [900, 640], [180, 640]], { lines: 14, width: [230, 70], amp: 30, freq: 1.1, sparks: [3, 7, 11], end: 0.95 }),
  ),
  /** A case study: one low swell that rises behind the client's logo. */
  case: variant(
    ribbon("light", [[300, 700], [760, 640], [1040, 330], [1560, 420]], { lines: 14, width: [60, 280], amp: 28, freq: 1.2, sparks: [4, 9] }),
  ),
  /** Reading pages: a few quiet lines in the empty corner. */
  legal: variant(
    ribbon("light", [[820, 240], [1080, 300], [1260, 520], [1560, 540]], { lines: 9, width: [60, 200], amp: 22, freq: 1, sparks: [4], peak: 0.17 }),
  ),
  /** The conversation: one stream over the form, one answering under it. */
  contact: variant(
    ribbon("light", [[-120, 210], [420, 60], [980, 300], [1560, 130]], { lines: 11, width: [130, 170], amp: 28, freq: 1.2, sparks: [2, 7] }),
    ribbon("light", [[1560, 770], [1020, 880], [460, 700], [-120, 830]], { lines: 11, width: [170, 130], amp: 26, freq: 1.2, sparks: [4, 8] }),
  ),
  /** Page not found: a line that wanders off and gives out. */
  lost: variant(
    ribbon("dark", [[1560, 380], [1160, 180], [1180, 760], [620, 470]], { lines: 12, width: [200, 70], amp: 60, freq: 1.8, sparks: [3, 8], end: 0.9 }),
  ),
  /** The tinted bands: in from the right edge, gone before the text. */
  band: variant(
    ribbon("light", [[1560, 330], [1300, 230], [1020, 520], [620, 400]], { lines: 12, width: [240, 60], amp: 26, freq: 1.1, sparks: [3, 8], peak: 0.24, end: 0.9 }),
  ),
  /** Call to action: everything leads to the button. */
  cta: variant(
    ribbon("dark", [[1560, 180], [1380, 330], [1240, 420], [1060, 440]], { lines: 11, width: [220, 26], amp: 24, freq: 1, sparks: [3, 7], end: 0.92 }),
    ribbon("dark", [[1560, 730], [1380, 590], [1240, 480], [1060, 460]], { lines: 11, width: [220, 26], amp: 24, freq: 1, sparks: [4, 8], end: 0.92 }),
  ),
} satisfies Record<string, WaveVariant>;

export type InnerWaves = keyof typeof INNER_WAVES;
