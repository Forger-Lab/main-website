"use client";
/* eslint-disable @next/next/no-img-element -- animated GIF, served as-is */
import { useRef, type ReactNode } from "react";
import { SceneTitle, useSceneIntro, type TitleWord } from "./SceneTitle";

/**
 * Website chapter, two views stacked in one stage:
 *   intro — "Your website speaks before you do." + the showcase screen
 *   cta   — "You might be the better business. But does your website say that?" + audit form
 *
 * The intro's entrance + cursor interactions come from useSceneIntro. The
 * scroll-driven intro → cta hand-off is a timeline the engine builds on these
 * class names (getWebsiteViewTl in engine.ts), so keep them in sync:
 *   .ws-copy  .ws-media-beat  .ws-cta-line  .ws-hl  .ws-cta-title  .ws-cta-sub  .ws-cta-form
 */

const TITLE: TitleWord[][] = [
  [{ text: "Your" }, { text: "website", accent: true }],
  [{ text: "speaks", accent: true }],
  [{ text: "before" }, { text: "you" }, { text: "do." }],
];

export default function WebsiteScene({ ctaForm }: { ctaForm: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useSceneIntro(root, "website");

  return (
    <div ref={root} className="story-inner ws-stage">
      {/* ---- view 1: intro ---- */}
      <div className="ws-view ws-intro">
        <div className="ws-copy">
          <div className="story-beat" data-beat="attract-a1">
            <SceneTitle lines={TITLE} label="Your website speaks before you do." className="ws-title" />
          </div>
          <div className="story-beat" data-beat="attract-a2">
            <p className="ws-lede sc-lede">
              Look different for the right reasons. We create digital experiences that reflect who you are and make
              your business worth exploring.
            </p>
          </div>
        </div>

        <div className="story-beat ws-media-beat" data-beat="attract-papers">
          <figure className="website-problem-media ws-media sc-media">
            <img
              src="/gifs/where-the-lead-goes.gif"
              alt="Animation showing a visitor leaving a brochure-style website and switching to a competitor"
              width={800}
              height={540}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </figure>
        </div>
      </div>

      {/* ---- view 2: cta (arrives from below as you scroll) ---- */}
      <div className="ws-view ws-cta">
        <div className="story-beat" data-beat="website-cta-1">
          <h2 className="ws-cta-title" aria-label="You might be the better business. But does your website say that?">
            <span className="ws-cta-line" aria-hidden="true">You might be the</span>
            <span className="ws-cta-line" aria-hidden="true">
              <span className="ws-hl">better business.</span>
            </span>
            <span className="ws-cta-line" aria-hidden="true">
              But does your <span className="ws-hl">website</span> say that?
            </span>
          </h2>
          <p className="website-cta-sub ws-cta-sub">
            <span>Let us take a look</span>
            <svg className="website-cta-arrow" viewBox="0 0 88 52" fill="none" aria-hidden="true">
              <path d="M6 12C34 8 60 18 66 44" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M55 37L67 46L76 34" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </p>
        </div>
        <div className="story-beat ws-cta-form" data-beat="website-cta-card">
          {ctaForm}
        </div>
      </div>
    </div>
  );
}
