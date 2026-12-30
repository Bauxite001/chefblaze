"use client";

import gsap from "gsap";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { Flames } from "@/components/fire/Flames";
import { DraftLabel } from "@/components/ui/DraftLabel";
import { Pill } from "@/components/ui/Pill";
import { useMotion } from "@/hooks/useMotion";
import { TOSS } from "./toss";

/** Everything goes up out of the pan, turns in the air, and falls back in as you scroll away. */
function build(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>("[data-stage]")!;
  const pieces = gsap.utils.toArray<HTMLElement>("[data-piece]", root);
  const throwUp = gsap.timeline({ paused: true });

  throwUp.fromTo("[data-pan]", { y: 26, rotation: -3 }, { keyframes: [{ y: 34, rotation: 2, duration: 0.18 }, { y: -26, rotation: -3, duration: 0.2 }, { y: 0, rotation: 0, duration: 0.7, ease: "back.out(1.6)" }] }, 0);
  pieces.forEach((el, i) => {
    const { x, y } = TOSS[i]!;
    const inner = el.querySelector("[data-spin]");
    const at = 0.24 + (i % 4) * 0.04;
    throwUp
      .fromTo(el, { x: () => -x * stage.clientWidth * 0.75 }, { x: 0, duration: 0.95, ease: "power2.out" }, at)
      .fromTo(el, { y: () => -y * stage.clientHeight }, { y: 0, duration: 0.95, ease: "back.out(1.5)" }, at)
      .fromTo(el, { scale: 0.3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45 }, at);
    // The turn is a strip of 14 photographs of the same vegetable.
    gsap.fromTo(inner, { backgroundPositionX: "0%" }, { backgroundPositionX: "100%", duration: 2.6 + (i % 3) * 0.7, ease: "steps(13)", repeat: -1, yoyo: true });
    gsap.to(inner, { y: i % 2 ? 16 : -16, rotation: i % 2 ? 9 : -9, duration: 2.3 + (i % 4) * 0.4, ease: "sine.inOut", repeat: -1, yoyo: true });
    gsap.to(el.parentElement, { y: () => -y * stage.clientHeight * 0.95, x: () => -x * stage.clientWidth * 0.8, scale: 0.4, ease: "power1.in", scrollTrigger: { trigger: root, start: "top top", end: "bottom 35%", scrub: 0.4, invalidateOnRefresh: true } });
  });

  const go = () => void throwUp.play(0);
  if (document.documentElement.dataset.load === "done") go();
  window.addEventListener("blaze:ready", go);
  return () => window.removeEventListener("blaze:ready", go);
}

export function Hero({ headline, intro, sample }: { headline: string; intro: string; sample: boolean }) {
  const root = useRef<HTMLElement>(null);
  useMotion(root, build);

  useEffect(() => {
    const el = root.current;
    if (!el || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const x = gsap.quickTo(el, "--mx", { duration: 0.9, ease: "power3" });
    const y = gsap.quickTo(el, "--my", { duration: 0.9, ease: "power3" });
    const move = (e: PointerEvent) => {
      x((e.clientX / window.innerWidth - 0.5) * -46);
      y((e.clientY / window.innerHeight - 0.5) * -30);
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, []);

  return (
    <section ref={root} id="top" className="hero" data-first="">
      <Flames className="hero-fire" heat={0.62} focus={0.85} />
      <h1 data-short={headline.length <= 19}>{headline}</h1>
      <div className="stage" data-stage="">
        <div className="pan" data-pan="">
          <div className="pan-plane">
            <span className="pan-handle" />
            <span className="pan-side" />
            <Image src="/images/pan.webp" alt="Black pan full of prawns, greens and peppers over a live flame" width={1400} height={1400} sizes="(max-width: 899px) 96vw, 52vw" loading="eager" fetchPriority="high" />
          </div>
        </div>
        {TOSS.map((t, i) => (
          <div
            key={i}
            className="toss"
            aria-hidden="true"
            style={{ "--x": t.x, "--y": t.y, "--size": t.size, "--depth": t.depth, zIndex: Math.round(t.depth * 10) } as React.CSSProperties}
          >
            <div data-piece="">
              <div data-spin="" style={{ backgroundImage: `url(/toss/${t.name}-turn.webp)`, rotate: `${t.rot}deg` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="hero-foot">
        <p>{intro}</p>
        <div className="hero-actions">
          <Pill href="/hire">Hire Chef Blaze</Pill>
          <a href="#food" className="quiet-link">
            See the food
          </a>
        </div>
        {sample && <DraftLabel>Sample photo</DraftLabel>}
      </div>
    </section>
  );
}
