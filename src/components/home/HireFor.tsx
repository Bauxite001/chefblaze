"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { DraftLabel } from "@/components/ui/DraftLabel";
import { Pill } from "@/components/ui/Pill";
import { RoundButton } from "@/components/ui/RoundButton";
import type { Service } from "@/content/types";

/** Swipe or step through; the card in the middle is in focus. */
export function HireFor({ services, sample }: { services: Service[]; sample: boolean }) {
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const update = () => {
      const middle = el.scrollLeft + el.clientWidth / 2;
      const gaps = [...el.children].map((c) => Math.abs((c as HTMLElement).offsetLeft + (c as HTMLElement).offsetWidth / 2 - middle));
      setActive(gaps.indexOf(Math.min(...gaps)));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    return () => el.removeEventListener("scroll", update);
  }, []);

  const go = (to: number) => {
    const el = list.current;
    const card = el?.children[to] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - el.clientWidth / 2, behavior: "smooth" });
  };

  return (
    <section id="hire-for" className="hire-for">
      <div className="hire-for-head">
        <h2>Hire me for</h2>
        {sample && <DraftLabel>Examples, he sets these himself</DraftLabel>}
        {services.length > 1 && (
          <div>
            <RoundButton back label="Previous" onClick={() => go(Math.max(0, active - 1))} />
            <RoundButton label="Next" onClick={() => go(Math.min(services.length - 1, active + 1))} />
          </div>
        )}
      </div>
      <ul ref={list} tabIndex={0} aria-label="Kinds of work">
        {services.map((s, i) => (
          <li key={s.id} data-active={i === active}>
            {s.photo && <Image src={s.photo.src} alt={s.photo.alt} fill sizes="(max-width: 899px) 82vw, 46rem" />}
            <div>
              <h3>{s.name}</h3>
              <p>{s.description}</p>
              <Pill href={`/hire?for=${encodeURIComponent(s.name)}`}>Ask about this</Pill>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
