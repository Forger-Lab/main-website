"use client";
import { useEffect, useRef, useState } from "react";
import { setupGsap } from "@/lib/gsap";
import { markReady } from "@/lib/ready";

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const gsap = setupGsap();
    let seen = false;
    try { seen = sessionStorage.getItem("sl-seen") === "1"; } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) {
      if (root.current) root.current.style.display = "none";
      markReady();
      return;
    }
    const counter = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        try { sessionStorage.setItem("sl-seen", "1"); } catch {}
        setGone(true);
      },
    });
    tl.from("[data-pl-mark]", { scale: 0.92, opacity: 0, duration: 0.45 })
      .to(counter, {
        v: 100, duration: 0.85, ease: "power1.inOut",
        onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(counter.v)); },
      }, 0.05)
      .to(root.current, { yPercent: -100, duration: 0.65, ease: "power3.inOut", onStart: markReady }, "+=0.1");
    const safety = window.setTimeout(() => { markReady(); setGone(true); }, 5000);
    return () => { window.clearTimeout(safety); tl.kill(); };
  }, []);

  if (gone) return null;
  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="inner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-pl-mark src="/brand/original/mark.png" alt="" />
        <div className="count"><span ref={num}>0</span><small>%</small></div>
      </div>
    </div>
  );
}
