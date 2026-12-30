"use client";

import gsap from "gsap";
import { useRef } from "react";
import { useMotion } from "@/hooks/useMotion";

/** Cold words catch, one after another, as you scroll. */
function build(root: HTMLElement) {
  gsap.fromTo(
    root.querySelectorAll("[data-word]"),
    { color: "#5b4a42" },
    { keyframes: { color: ["#5b4a42", "#ff5a1f", "#ffc23d", "#f6efe6"] }, stagger: 0.12, duration: 0.6, ease: "none", scrollTrigger: { trigger: root, start: "top 72%", end: "bottom 45%", scrub: 0.4 } },
  );
}

export function Ignite({ text, children }: { text: string; children?: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useMotion(root, build);
  return (
    <section ref={root} className="ignite">
      <p>
        {text.split(" ").map((w, i) => (
          <span key={i} data-word="">
            {w}{" "}
          </span>
        ))}
      </p>
      {children}
    </section>
  );
}
