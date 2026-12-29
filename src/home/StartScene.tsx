import Sweep from "@/components/Sweep";
import { useRef, type ReactNode } from "react";
import Img from "@/components/Img";
import { CLIENT_LOGO_ITEMS } from "./data";
import { SceneTitle, useSceneIntro, type TitleWord } from "./SceneTitle";

/**
 * "Get your free audit" — the closing scene before the footer.
 *
 * Copy left, the audit card right (dark glass), the footer cue under both.
 * Entrance + cursor interactions come from useSceneIntro like every scene:
 * the heading racks into focus word by word, the lede rises line by line,
 * then the card and the footer cue (.sc-media) settle in.
 *
 * The engine's footer hand-off animates `.story-inner` and listens for
 * [data-footer-open], so keep both.
 */

const TITLE: TitleWord[][] = [
  [{ text: "Ready" }, { text: "to" }, { text: "see" }],
  [{ text: "where" }, { text: "growth" }],
  [{ text: "is" }, { text: "leaking?", accent: true }],
];

export default function StartScene({ form }: { form: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  // the card holds a form: a whisper of tilt, not a showpiece one
  useSceneIntro(root, "start", { mediaTiltY: 3, mediaTiltX: 2 });

  return (
    <div ref={root} className="story-inner st-stage">
      <div className="st-copy">
        <div className="story-beat" data-beat="start-1">
          <SceneTitle lines={TITLE} label="Ready to see where growth is leaking?" />
        </div>
        <div className="story-beat" data-beat="start-2">
          <p className="st-lede sc-lede">
            UK &amp; Ireland · Saudi Arabia · UAE · Pakistan — one small team from first click to internal ops.
          </p>
        </div>
      </div>

      <div className="story-beat" data-beat="start-card">
        <div className="price-panel legal-panel st-card sc-media">
          <h3>Get your free Site &amp; Workflow Audit.</h3>
          <p>
            Drop your work email below. We&apos;ll review your search visibility, lead handling, and internal
            bottlenecks and send back what we&apos;d fix first — within 1 business day.
          </p>
          {form}
          <div className="clients-strip-row" aria-label="Clients we have grown">
            {CLIENT_LOGO_ITEMS.map((item) => (
              <a key={item.slug} href={`/work/${item.slug}`} title={`${item.name} (${item.market})`}>
                {item.logo.src ? (
                  <Img
                    src={item.logo.src}
                    alt={item.logo.alt}
                    width={96}
                    height={28}
                    sizes="96px"
                    style={{ width: "auto", height: "auto", maxHeight: 28 }}
                  />
                ) : (
                  <span className="clients-strip-wordmark">{item.logo.text?.main}</span>
                )}
              </a>
            ))}
          </div>
          <div className="audit-panel-foot">
            <span>Free, no obligation · Plain English</span>
            <a href="/work">See all case studies</a>
          </div>
        </div>
      </div>

      <div className="story-beat" data-beat="start-footer-cue">
        <button
          type="button"
          className="start-footer-cue sc-media sweep"
          data-footer-open="true"
          aria-label="Open site footer and navigation links"
        >
          <Sweep>
            <span>Explore links &amp; company info</span>
            <svg viewBox="0 0 20 12" fill="none" aria-hidden="true">
              <path d="M2 2.5L10 9.5L18 2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Sweep>
        </button>
      </div>
    </div>
  );
}
