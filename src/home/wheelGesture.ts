/**
 * Tells one scroll gesture from the next, so a swipe moves the story once.
 *
 * A gesture is "spent" when it moves the story. From then on its momentum, its
 * jitter and anything the browser held back while a scene was loading are
 * ignored, until a new gesture begins: a real pause, a change of direction, or a
 * clear new push after the old one has faded.
 */
const FRAME = 16;
/** Quiet time that ends a gesture. Longer than the gaps inside one flick of a mouse wheel. */
const PAUSE = 260;
/** After this long, even a weak delta is a new gesture and not a straggler. */
const LONG_PAUSE = 600;
/** A frame this late means the page was stuck: that time was not a pause. */
const STALL = 80;
/** Someone who simply keeps scrolling moves on about this often. */
const SUSTAINED = 1000;
/** …but always gets to see where they landed first. */
const DWELL = 600;

export function createWheelGesture() {
  let lastAt = -Infinity;
  let lastMag = 0;
  let dir = 0;
  let level = 0; // smoothed speed
  let peak = 0; // strongest `level` of this gesture
  let floor = Infinity; // lowest `level` since it faded; Infinity = has not faded
  let rises = 0;
  let notched = false;
  let spentAt: number | null = null;
  let movingAt = -Infinity; // last time the story was seen moving

  // Frames tell a stuck page from a resting hand.
  let raf = 0;
  let lastFrame = 0;
  let stalled = 0;
  const watch = () => {
    const now = performance.now();
    if (now - lastFrame > STALL) stalled += now - lastFrame;
    lastFrame = now;
    raf = now - lastAt < LONG_PAUSE ? requestAnimationFrame(watch) : 0;
  };

  function begin(mag: number, nextDir: number) {
    dir = nextDir;
    level = peak = mag;
    floor = Infinity;
    rises = 0;
    spentAt = null;
  }

  return {
    /** Takes in one wheel event. Returns true when it starts a new gesture. */
    feed(dy: number, at: number): boolean {
      const now = performance.now();
      const mag = Math.abs(dy);
      const nextDir = dy > 0 ? 1 : -1;
      const gap = at - lastAt;
      if (raf && now - lastFrame > STALL) stalled += now - lastFrame;
      const quiet = gap - stalled;
      stalled = 0;
      lastFrame = now;
      // a mouse wheel sends the same big delta (or a multiple of it) every time
      notched = mag >= 50 && lastMag >= 50 && (mag % lastMag === 0 || lastMag % mag === 0);
      lastAt = at;
      lastMag = mag;
      if (!raf) raf = requestAnimationFrame(watch);

      // events merged by a slow frame add up: compare speed, not size
      const speed = (mag * FRAME) / Math.max(FRAME, Math.min(gap, PAUSE));
      const weak = mag < 4 || mag < peak * 0.45;

      if (quiet > LONG_PAUSE || (quiet > PAUSE && !weak) || (nextDir !== dir && (dir === 0 || !weak))) {
        begin(mag, nextDir);
        return true;
      }
      if (nextDir !== dir) return false; // a stray tick the other way

      const before = level;
      level += (speed - level) * 0.4;
      peak = Math.max(peak, level);
      if (level < peak * 0.5) floor = Math.min(floor, level);
      rises = !notched && level > before + 0.5 ? rises + 1 : 0;
      if (spentAt !== null && rises >= 3 && level > floor * 2.5 + 8) {
        begin(level, nextDir);
        return true;
      }
      return false;
    },
    /** This gesture has moved the story. */
    spend() {
      spentAt = performance.now();
    },
    /** The story is still moving: the dwell starts once it stops. */
    moving() {
      movingAt = performance.now();
    },
    /** Whether the gesture may move the story now. */
    get free() {
      if (spentAt === null) return true;
      const now = performance.now();
      if (now - spentAt < SUSTAINED || now - movingAt < DWELL) return false;
      return notched || (level >= 4 && level >= peak * 0.5);
    },
    destroy() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
