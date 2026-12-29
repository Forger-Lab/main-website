import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;
export function setupGsap() {
  if (registered || typeof window === "undefined") return gsap;
  gsap.registerPlugin(ScrollTrigger);
  // One easing for the whole site (reference site: power2.out almost everywhere).
  gsap.defaults({ ease: "power2.out" });
  registered = true;
  return gsap;
}

export { gsap, ScrollTrigger };
