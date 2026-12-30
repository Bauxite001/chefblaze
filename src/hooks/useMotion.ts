"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, type RefObject } from "react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Runs an animation inside `scope` only for people who haven't asked for less
 * motion, and tidies up after itself. Everything is visible without it.
 * Define `build` outside the component so it stays the same between renders.
 */
export function useMotion(scope: RefObject<HTMLElement | null>, build: (root: HTMLElement, wide: boolean) => void | (() => void)) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const mm = gsap.matchMedia(root);
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 900px)" }, (ctx) => {
      const { motion, wide } = ctx.conditions as { motion: boolean; wide: boolean };
      return motion ? build(root, wide) : undefined;
    });
    return () => mm.revert();
  }, [scope, build]);
}
