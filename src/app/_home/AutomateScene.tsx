"use client";
/* eslint-disable @next/next/no-img-element -- animated GIF, served as-is */
import { useEffect, useRef, useState } from "react";
import { AutomateShowcase } from "./AutomateShowcase";
import { SceneTitle, useSceneIntro, type TitleWord } from "./SceneTitle";

/**
 * "Deliver faster" chapter, two views:
 *   intro    — "Some things shouldn't need doing twice. …" + the to-do list GIF
 *   showcase — "What could work better in your business?" + the bento
 *
 * Both views share one grid cell. The scroll-scrubbed intro → showcase hand-off
 * is built by the engine (getAutomateViewTl) on these names, so keep them:
 *   .as-copy  [data-beat="automate-stage"]  .automate-showcase-head  .automate-tile  .automate-noon-card
 * Entrance + cursor interactions come from useSceneIntro (same as the other scenes).
 */

// Short lines on purpose: a narrow poster column, so the frame belongs to the to-do list.
const TITLE: TitleWord[][] = [
  [{ text: "Some" }, { text: "things" }],
  [{ text: "shouldn't" }, { text: "need" }],
  [{ text: "doing" }, { text: "twice.", accent: true }],
  [{ text: "More" }, { text: "business" }],
  [{ text: "shouldn't" }, { text: "mean" }],
  [{ text: "more" }, { text: "chaos." }],
];

function AutomateTodoGif() {
  const [started, setStarted] = useState(false);
  const figureRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (started) return;

    const onActive = (event: Event) => {
      if ((event as CustomEvent<{ active: boolean }>).detail?.active) setStarted(true);
    };
    document.addEventListener("mappy:automate-intro-active", onActive);

    const el = figureRef.current;
    const io = el
      ? new IntersectionObserver(
          (entries, observer) => {
            if (!document.documentElement.classList.contains("mobile-cinematic-mode")) return;
            if (entries.some((entry) => entry.isIntersecting)) {
              setStarted(true);
              observer.disconnect();
            }
          },
          { threshold: 0.25 },
        )
      : null;
    if (el && io) io.observe(el);

    return () => {
      document.removeEventListener("mappy:automate-intro-active", onActive);
      io?.disconnect();
    };
  }, [started]);

  return (
    <figure ref={figureRef} className="automate-todo-media sc-media">
      <img
        src={started ? "/gifs/todo.gif" : "/gifs/todo-poster.png"}
        alt="Animation of a daily to-do list of routine tasks being checked off automatically"
        width={1152}
        height={566}
        loading={started ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
      />
    </figure>
  );
}

export default function AutomateScene() {
  const root = useRef<HTMLDivElement>(null);
  useSceneIntro(root, "automate");

  return (
    <div ref={root} className="story-inner as-stage">
      {/* ---- view 1: intro ---- */}
      <div className="as-intro">
        <div className="story-beat as-copy" data-beat="automate-1">
          <SceneTitle
            lines={TITLE}
            label="Some things shouldn't need doing twice. More business shouldn't mean more chaos."
          />
          <p className="as-lede sc-lede">
            From everyday administrative tasks to customer enquiries and follow-ups, we find ways to get routine work
            done without constantly involving your team.
          </p>
        </div>

        <div className="story-beat" data-beat="automate-stage">
          <AutomateTodoGif />
        </div>
      </div>

      {/* ---- view 2: showcase ---- */}
      <div className="story-beat" data-beat="automate-showcase">
        <AutomateShowcase />
      </div>
    </div>
  );
}
