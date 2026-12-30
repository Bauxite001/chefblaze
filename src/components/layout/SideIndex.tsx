"use client";

import { useEffect, useState } from "react";

/** Down the right-hand side of the home page: where you are, and a way to jump. */
export function SideIndex({ items }: { items: { id: string; label: string }[] }) {
  const [past, setPast] = useState(false);
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const seen = new IntersectionObserver((all) => all.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-45% 0px -50%" });
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) seen.observe(el);
    });
    const footer = document.querySelector("footer");
    const end = new IntersectionObserver(([e]) => setPast(e!.isIntersecting));
    if (footer) end.observe(footer);
    return () => {
      seen.disconnect();
      end.disconnect();
    };
  }, [items]);
  return (
    <nav className="side-index" data-past={past} aria-label="On this page">
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined}>
              <span>{i.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
