"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { BurningLogo } from "./BurningLogo";
import { Flames } from "./Flames";

const SHORTEST = 1.9;
const LONGEST_MS = 6000;

/** The logo catches fire as the page gets ready, then flares and is gone. Plays on every load. */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const inside = useRef(0);
  const floor = useRef(0.05);

  useEffect(() => {
    const html = document.documentElement;
    const site = document.getElementById("site");
    if (html.dataset.load !== "on" || !root.current || !site) return;
    site.inert = true;
    window.scrollTo(0, 0);
    let over = false;
    const off = new AbortController();

    const done = () => {
      if (over) return;
      over = true;
      off.abort();
      progress.kill();
      site.inert = false;
      html.dataset.load = "leaving";
      window.dispatchEvent(new Event("blaze:ready"));
      gsap.to(root.current, { autoAlpha: 0, duration: 0.6, ease: "power1.inOut", onComplete: () => void (html.dataset.load = "done") });
    };
    const show = { n: 0 };
    const paint = () => {
      if (number.current) number.current.textContent = `${Math.round(show.n)}%`;
      inside.current = show.n * 0.0148;
      floor.current = 0.05 + show.n * 0.0032;
    };
    // The count stops at 90 until the hero photographs and lettering have really arrived.
    const progress = gsap.timeline().to(show, { n: 90, duration: SHORTEST, ease: "power1.inOut", onUpdate: paint });
    const pictures = [...document.querySelectorAll<HTMLImageElement>("[data-first] img")].map((i) => i.decode().catch(() => undefined));
    const ready = Promise.race([Promise.all([document.fonts.ready, ...pictures]), new Promise((r) => window.setTimeout(r, LONGEST_MS))]);
    Promise.all([ready, progress.then()]).then(() => {
      if (over) return;
      gsap
        .timeline({ onComplete: done })
        .to(show, { n: 100, duration: 0.3, onUpdate: paint })
        .to(floor, { current: 1.18, duration: 0.6, ease: "power2.in" });
    });
    window.addEventListener("keydown", (e) => e.key === "Escape" && done(), { signal: off.signal });
    root.current.querySelector("button")?.addEventListener("click", done, { signal: off.signal });
    return () => {
      over = true;
      off.abort();
      progress.kill();
      site.inert = false;
    };
  }, []);

  return (
    <div ref={root} className="loader">
      <Flames className="loader-floor" dial={floor} />
      <BurningLogo dial={inside} />
      <span ref={number} className="loader-number" aria-hidden="true">
        0%
      </span>
      <button type="button">Skip</button>
    </div>
  );
}
