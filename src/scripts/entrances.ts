import { SplitText, gsap } from "@/lib/gsap";
import { DUR, EASE } from "@/lib/motion";

/**
 * Entrance moves for the inner pages (the home page fades instead: home/entrances.ts). Each kind of element always arrives from the same side:
 *   title  letters slide in from the left, smeared wide, and snap to shape
 *   label  letters rise from below, centre outward
 *   copy   letters drop from above, line by line, left to right
 *   action drops down from above
 *   field  uncovers from the left
 *   panel  wipes in from its top-right corner
 * Each adds itself to `tl` at `at`. Text is split only while it moves, then restored.
 */
type Timeline = gsap.core.Timeline;

const CORNER = "polygon(115% -15%, 115% -15%, 115% -15%, 115% -15%)";
// past the edges, so shadows are inside the clip when it's removed
const FULL = "polygon(-15% -15%, 115% -15%, 115% 115%, -15% 115%)";

type Split = { chars: Element[]; lines: Element[]; revert: () => void };
const splits = new Set<Split>();

/** Put back any text still split. Call before the page goes away. */
export function restoreText() {
  splits.forEach((split) => split.revert());
  splits.clear();
}

/** Pins the browser's own line breaks with <br>s, and returns a function that removes them. */
function pinLines(el: HTMLElement) {
  const breaks: [Text, number][] = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let bottom: number | null = null;
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    for (let i = 0; i < node.data.length; i++) {
      if (/\s/.test(node.data[i])) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const box = range.getBoundingClientRect();
      if (!box.height) continue;
      if (bottom !== null && box.top + box.height / 2 > bottom) breaks.push([node, i]);
      bottom = box.bottom;
    }
  }
  // last first, so earlier offsets stay valid
  for (const [node, i] of breaks.reverse()) {
    const br = document.createElement("br");
    br.className = "in-br";
    let next: Node = i ? node.splitText(i) : node;
    // a break just inside a <strong> would split into an extra blank line: put it before the tag
    while (!next.previousSibling && next.parentNode !== el) next = next.parentNode!;
    next.parentNode!.insertBefore(br, next);
  }
  el.style.whiteSpace = "nowrap";
  return () => {
    el.querySelectorAll(".in-br").forEach((br) => br.remove());
    el.style.whiteSpace = "";
    el.normalize();
  };
}

/**
 * Separated letters lose their kerning and words can't break at hyphens, so split text can wrap
 * differently from the finished text. Lines are pinned first, then split, then their letters.
 */
function split(el: HTMLElement, mask: "chars" | "lines"): Split {
  const unpin = pinLines(el);
  const lines = SplitText.create(el, { type: "lines", linesClass: "in-line", mask: mask === "lines" ? "lines" : undefined });
  const letters = SplitText.create(lines.lines, {
    type: "words,chars",
    charsClass: "in-char",
    aria: "none", // the outer split already labels the element
    mask: mask === "chars" ? "chars" : undefined,
  });
  const text = {
    chars: letters.chars,
    lines: lines.lines,
    revert: () => {
      letters.revert();
      lines.revert();
      unpin();
    },
  };
  splits.add(text);
  return text;
}

/** Restores the element once everything that moves its letters has finished. Returns an early way out. */
function restoreAt(tl: Timeline, text: Split, time: number) {
  const restore = () => {
    if (splits.delete(text)) text.revert();
  };
  tl.call(restore, undefined, time);
  return restore;
}

/** Letters, each in its own mask, slide in from the left and snap to shape. Returns when they're done. */
function letters(tl: Timeline, chars: Element[], at: number) {
  const n = chars.length;
  const slide = Math.min(0.6, n * 0.02);
  const settle = { duration: 1.6, amount: Math.min(0.6, n * 0.03) };
  gsap.set(chars, { transformOrigin: "right center" });
  tl.fromTo(chars, { xPercent: -110 }, { xPercent: 0, duration: 0.5, ease: EASE.out, stagger: { amount: slide } }, at)
    .fromTo(chars, { scaleX: 3 }, { scaleX: 1, duration: settle.duration, ease: EASE.out, stagger: { amount: settle.amount, from: "end" } }, at);
  return at + settle.duration + settle.amount;
}

export function title(tl: Timeline, el: HTMLElement, at: number) {
  const text = split(el, "chars");
  const end = letters(tl, text.chars, at);
  // the accent rule under the heading
  tl.fromTo(el, { "--rule": 0 }, { "--rule": 1, duration: DUR.base, ease: EASE.out, clearProps: "--rule" }, at + 0.45);
  restoreAt(tl, text, end);
}

export function label(tl: Timeline, el: HTMLElement, at: number) {
  // .eyebrow is a flex row: keep its text a single item while split
  let inner = el.querySelector<HTMLElement>(":scope > .in-label");
  if (!inner) {
    inner = document.createElement("span");
    inner.className = "in-label";
    inner.append(...el.childNodes);
    el.append(inner);
  }
  const text = split(inner, "lines");
  tl.fromTo(text.chars, { yPercent: 130 }, { yPercent: 0, duration: DUR.base, ease: EASE.out, stagger: { each: 0.008, from: "center" } }, at)
    .fromTo(el, { "--label-dot": 0 }, { "--label-dot": 1, duration: DUR.base, ease: EASE.out, clearProps: "--label-dot" }, at);
  restoreAt(tl, text, at + 0.8 + text.chars.length * 0.008);
}

export function copy(tl: Timeline, el: HTMLElement, at: number) {
  const text = split(el, "lines");
  let end = at;
  text.lines.forEach((line, i) => {
    const chars = line.querySelectorAll(".in-char");
    const start = at + i * 0.05;
    tl.fromTo(chars, { yPercent: -130 }, { yPercent: 0, duration: DUR.base, ease: EASE.out, stagger: { each: 0.008 } }, start);
    end = Math.max(end, start + 0.8 + chars.length * 0.008);
  });
  // filled words: the block fades up under its letters
  const blocks = el.querySelectorAll(".leads-solid-highlight");
  if (blocks.length) tl.fromTo(blocks, { opacity: 0 }, { opacity: 1, duration: DUR.quick }, at + 0.3);
  return restoreAt(tl, text, end);
}

export function action(tl: Timeline, els: HTMLElement[], at: number) {
  tl.fromTo(
    els,
    { y: -18, clipPath: "inset(0% 0% 100% 0%)" },
    { y: 0, clipPath: "inset(-20% -20% -20% -20%)", duration: DUR.base, ease: EASE.out, stagger: 0.08, clearProps: "transform,clipPath" },
    at,
  );
}

export function field(tl: Timeline, els: HTMLElement[], at: number) {
  tl.fromTo(
    els,
    { clipPath: "inset(-10% 100% -10% 0%)" },
    { clipPath: "inset(-10% -5% -10% 0%)", duration: DUR.slow, ease: EASE.out, stagger: 0.09, clearProps: "clipPath" },
    at,
  );
}

export function panel(tl: Timeline, els: Element[], at: number) {
  tl.fromTo(
    els,
    { clipPath: CORNER },
    { clipPath: FULL, duration: DUR.slow, ease: "power3.out", stagger: 0.09, clearProps: "clipPath" },
    at,
  );
}

/** Hold panels out of sight until their turn. */
export function hidePanels(els: Element[]) {
  if (els.length) gsap.set(els, { clipPath: CORNER });
}
