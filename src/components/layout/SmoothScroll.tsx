"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

gsap.registerPlugin(ScrollTrigger);

/** Smooths mouse-wheel scrolling. Phones and tablets keep their own scrolling. */
export function SmoothScroll() {
  const enabled = useMediaQuery("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const lenis = useRef<Lenis>(null);
  const path = usePathname();

  useEffect(() => {
    if (!enabled) return;
    const l = new Lenis({ lerp: 0.12, anchors: true });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      l.destroy();
      lenis.current = null;
    };
  }, [enabled]);

  useEffect(() => {
    if (!window.location.hash) lenis.current?.scrollTo(0, { immediate: true, force: true });
    const settle = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    const ready = () => ScrollTrigger.refresh();
    window.addEventListener("blaze:ready", ready);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("blaze:ready", ready);
    };
  }, [path]);

  return null;
}
