"use client";
import { useState } from "react";
import { HERO_ANIMATION_SVG } from "./heroAnimationSvg";
import "./hero-animation.css";

/**
 * Hero illustration: discovery → website → automated operations, on a 9s loop.
 * The SVG carries its own reduced-motion rules; the button lets anyone stop the loop.
 * `data-hub-bubble="website"` makes the first chapter open out of this panel.
 */
export default function HeroAnimation() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="hero-visual" data-hub-bubble="website">
      <div
        className={`hero-anim${paused ? " is-paused" : ""}`}
        dangerouslySetInnerHTML={{ __html: HERO_ANIMATION_SVG }}
      />
      <button
        type="button"
        className="hero-anim-toggle"
        aria-pressed={paused}
        aria-label={paused ? "Play animation" : "Pause animation"}
        onClick={() => setPaused((p) => !p)}
      >
        {paused ? (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M5 3.5v9l7.5-4.5z" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M5 3.5v9M11 3.5v9" />
          </svg>
        )}
      </button>
    </div>
  );
}
