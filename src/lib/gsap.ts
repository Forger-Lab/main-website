import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Draggable } from "gsap/Draggable";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

let registered = false;
export function setupGsap() {
  if (registered || typeof window === "undefined") return gsap;
  gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, MotionPathPlugin);
  // One easing for the whole site (reference site: power2.out almost everywhere).
  gsap.defaults({ ease: "power2.out" });
  registered = true;
  return gsap;
}

export { gsap, ScrollTrigger, SplitText, Draggable, MotionPathPlugin };
