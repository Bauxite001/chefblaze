"use client";

import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { DraftLabel } from "@/components/ui/DraftLabel";
import { RoundButton } from "@/components/ui/RoundButton";
import type { Dish } from "@/content/types";
import { useMotion } from "@/hooks/useMotion";

function build(root: HTMLElement) {
  gsap.fromTo(root.querySelector("[data-turn]"), { rotation: -28 }, { rotation: 28, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.5 } });
}

/** One dish at a time, with what went into it standing round the plate. */
export function Signature({ dishes, sample }: { dishes: Dish[]; sample: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  useMotion(root, build);
  const dish = dishes[index]!;
  const chips = dish.ingredients.slice(0, 6);
  const move = (by: number) => setIndex((i) => (i + by + dishes.length) % dishes.length);

  return (
    <section ref={root} id="food" className="signature">
      <div className="signature-head" aria-live="polite">
        {dish.cuisine && <span className="tag">{dish.cuisine}</span>}
        <h2 key={dish.id}>
          <Link href={`/dishes/${dish.slug}`}>{dish.name}</Link>
        </h2>
        {sample && <DraftLabel>Sample dish and photo</DraftLabel>}
      </div>
      <div className="orbit">
        <ul className="orbit-chips" key={`chips-${dish.id}`} aria-label="Main ingredients">
          {chips.map((c, i) => {
            // Left half first, then right, spread along the arc above the plate.
            const left = i < Math.ceil(chips.length / 2);
            const n = left ? i : i - Math.ceil(chips.length / 2);
            const angle = left ? 196 + n * 21 : -16 - n * 21;
            return (
              <li key={c} style={{ "--a": `${angle}deg`, "--i": i } as React.CSSProperties}>
                <span>{c}</span>
              </li>
            );
          })}
        </ul>
        <div className="orbit-plate" data-turn="">
          {dishes.map((d, i) => (
            <Image key={d.id} src={d.photo!.src} alt={i === index ? d.photo!.alt : ""} aria-hidden={i !== index} data-active={i === index} fill sizes="(max-width: 899px) 90vw, 46vw" />
          ))}
        </div>
        {dishes.length > 1 && (
          <div className="orbit-controls">
            <RoundButton back label="Previous dish" onClick={() => move(-1)} />
            <RoundButton label="Next dish" onClick={() => move(1)} />
          </div>
        )}
      </div>
    </section>
  );
}
