"use client";
import { useEffect, useRef } from "react";
import { setupGsap } from "@/lib/gsap";
import type { Market } from "@/lib/cases";
import Flags from "./Flags";

// Figures are exactly as stated in the client brief (PKR converted to USD at ~276.5 PKR/USD, rounded down).
const METRICS: { to: number; dec: number; pre: string; suf: string; text: string; who: string; market: Market }[] = [
  { to: 100, dec: 0, pre: "", suf: "%", text: "of ~2,000 class hours reviewed automatically. Not a sample.", who: "Noon Academy", market: "Saudi Arabia" },
  { to: 20, dec: 0, pre: "", suf: "/day", text: "applications handled hands-free. GDPR-safe, zero office visits.", who: "Vigilant Security", market: "UK & Ireland" },
  { to: 0.36, dec: 2, pre: "$", suf: "", text: "per lead. About 500 qualified leads on under $200 of ad spend.", who: "Allied College", market: "Pakistan" },
  { to: 9, dec: 0, pre: "$", suf: "K+", text: "in online tuition, from a standing start, in six months.", who: "ArchiTech Institute", market: "Pakistan" },
];

const fmt = (v: number, dec: number) =>
  v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });

export default function Metrics() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const gsap = setupGsap();
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(".metric", root.current);
      gsap.from(cards, {
        opacity: 0, y: 28, duration: 0.75, stagger: 0.08,
        scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
      });
      cards.forEach((card, i) => {
        const m = METRICS[i];
        const out = card.querySelector<HTMLElement>("[data-num]")!;
        const obj = { v: 0 };
        gsap.to(obj, {
          v: m.to, duration: 1.5, ease: "power2.out",
          scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
          onUpdate: () => { out.textContent = `${m.pre}${fmt(obj.v, m.dec)}${m.suf}`; },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="metrics" aria-label="Results">
      <div className="container" ref={root}>
        <div className="grid">
          {METRICS.map((m) => (
            <div className="metric glass" key={m.who}>
              <div className="num" data-num>{`${m.pre}${fmt(m.to, m.dec)}${m.suf}`}</div>
              <p>{m.text}</p>
              <div className="who"><Flags market={m.market} size={16} />{m.who}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
