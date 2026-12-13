"use client";
/* eslint-disable @next/next/no-img-element -- animated GIF, served as-is */
import { useRef, type ReactNode } from "react";
import { GetFoundLogoBand } from "./GetFoundLogos";
import { SceneTitle, useSceneIntro, type TitleWord } from "./SceneTitle";

/**
 * "Get found" chapter, two views stacked in one stage:
 *   intro — floating platform chips, "Be found. Be remembered." + search/phone visual
 *   deck  — "Show up at the right moment." + the lead cards
 *
 * Entrance + cursor interactions come from useSceneIntro. The scroll-driven
 * intro → deck hand-off is built by the engine (getLeadsViewTl) on:
 *   [data-beat="leads-intro-logos-top|bottom"]  .ls-copy  [data-beat="leads-intro-media"]
 *   [data-beat="leads-1"]  [data-beat="leads-cards"]
 */

const TITLE: TitleWord[][] = [
  [{ text: "Be" }, { text: "found." }],
  [{ text: "Be" }, { text: "remembered.", accent: true }],
];

export default function LeadsScene({ deck }: { deck: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useSceneIntro(root, "leads");

  return (
    <div ref={root} className="story-inner ls-stage">
      {/* ---- view 1: intro ---- */}
      <div className="ls-view ls-intro">
        <div className="story-beat" data-beat="leads-intro-logos-top">
          <GetFoundLogoBand band="top" />
        </div>

        <div className="ls-copy">
          <div className="story-beat" data-beat="leads-intro-1">
            <SceneTitle lines={TITLE} label="Be found. Be remembered." />
          </div>
          <div className="story-beat" data-beat="leads-intro-2">
            <p className="sc-lede">
              Build recognition before <span className="leads-solid-highlight">customers</span> start looking. Make
              sure they <span className="leads-solid-highlight">find you</span> when they do.
            </p>
          </div>
        </div>

        <div className="story-beat" data-beat="leads-intro-media">
          <figure className="leads-intro-media sc-media">
            <img
              src="/gifs/search-and-phone.gif"
              alt="Animation showing a customer searching online and seeing a recognizable brand on their phone"
              width={1152}
              height={566}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </figure>
        </div>

        <div className="story-beat" data-beat="leads-intro-logos-bottom">
          <GetFoundLogoBand band="bottom" />
        </div>
      </div>

      {/* ---- view 2: deck (arrives from below as you scroll) ---- */}
      <div className="ls-view ls-deck">
        <div className="story-beat" data-beat="leads-1">
          <h2>Show up at the right moment.</h2>
        </div>
        <div className="story-beat" data-beat="leads-cards">
          {deck}
        </div>
      </div>
    </div>
  );
}
