"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Dish } from "@/content/types";

export function DishGrid({ dishes }: { dishes: Dish[] }) {
  const [kind, setKind] = useState<string | null>(null);
  const kinds = [...new Set(dishes.map((d) => d.cuisine).filter(Boolean))];
  const shown = kind ? dishes.filter((d) => d.cuisine === kind) : dishes;
  return (
    <>
      {kinds.length > 1 && (
        <div className="kinds" role="group" aria-label="Filter by kind of food">
          <button type="button" aria-pressed={kind === null} onClick={() => setKind(null)}>
            Everything
          </button>
          {kinds.map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
              {k}
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "dish" : "dishes"} shown
      </p>
      <ul className="grid">
        {shown.map((d, i) => (
          <li key={d.id}>
            <Link href={`/dishes/${d.slug}`}>
              <span className="grid-photo">{d.photo ? <Image src={d.photo.src} alt={d.photo.alt} fill sizes="(max-width: 899px) 92vw, 60vw" loading={i < 2 ? "eager" : "lazy"} /> : <span>Photo to come</span>}</span>
              <h2>{d.name}</h2>
              {(d.occasion || d.year) && <p>{[d.occasion, d.year].filter(Boolean).join(", ")}</p>}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
