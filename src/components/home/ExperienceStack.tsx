"use client";

import gsap from "gsap";
import { useRef } from "react";
import { DraftLabel } from "@/components/ui/DraftLabel";
import type { Experience } from "@/content/types";
import { useMotion } from "@/hooks/useMotion";

/** Cards pile up; the ones underneath cool and sink back. */
function build(root: HTMLElement) {
  const cards = gsap.utils.toArray<HTMLElement>("[data-card]", root);
  cards.slice(0, -1).forEach((card, i) => {
    gsap.fromTo(card, { scale: 1, filter: "brightness(1)" }, { scale: 0.93, filter: "brightness(.55)", ease: "none", scrollTrigger: { trigger: cards[i + 1], start: "top 85%", end: "top 25%", scrub: true } });
  });
}

export function ExperienceStack({ items, sample }: { items: Experience[]; sample: boolean }) {
  const root = useRef<HTMLElement>(null);
  useMotion(root, build);
  return (
    <section ref={root} id="experience" className="experience">
      <div className="experience-head">
        <h2>Where I&rsquo;ve stood the heat</h2>
        {sample && <DraftLabel>Waiting for his real experience</DraftLabel>}
      </div>
      <ol>
        {items.map((e, i) => (
          <li key={e.id} style={{ "--n": i } as React.CSSProperties}>
            <article data-card="">
              <p className="experience-when">{e.period}</p>
              <div>
                <h3>{e.role}</h3>
                <p className="experience-place">
                  {e.place}
                  {e.location && <span>{e.location}</span>}
                </p>
                {e.description && <p>{e.description}</p>}
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
