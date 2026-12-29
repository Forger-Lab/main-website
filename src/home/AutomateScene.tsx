import { useRef } from "react";
import FasterArt from "./art/FasterArt";
import { AutomateShowcase } from "./AutomateShowcase";
import { SceneTitle, useSceneIntro, type TitleWord } from "./SceneTitle";

/**
 * "Deliver faster" chapter, two views:
 *   intro    — "Some things shouldn't need doing twice. …" + the drawing
 *   showcase — "What could work better in your business?" + the bento
 *
 * Both views share one grid cell. The scroll-scrubbed intro → showcase hand-off
 * is built by the engine (getAutomateViewTl) on these names, so keep them:
 *   .as-copy  [data-beat="automate-stage"]  .automate-showcase-head  .wb-row  .wb-case
 * Entrance + cursor interactions come from useSceneIntro (same as the other scenes).
 */

// Short lines on purpose: a narrow poster column, so the frame belongs to the drawing.
const TITLE: TitleWord[][] = [
  [{ text: "Some" }, { text: "things" }],
  [{ text: "shouldn't" }, { text: "need" }],
  [{ text: "doing" }, { text: "twice.", accent: true }],
  [{ text: "More" }, { text: "business" }],
  [{ text: "shouldn't" }, { text: "mean" }],
  [{ text: "more" }, { text: "chaos." }],
];

function AutomateArt() {
  return (
    <figure className="automate-todo-media sc-media">
      <FasterArt />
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
          <AutomateArt />
        </div>
      </div>

      {/* ---- view 2: showcase ---- */}
      <div className="story-beat" data-beat="automate-showcase">
        <AutomateShowcase />
      </div>
    </div>
  );
}
