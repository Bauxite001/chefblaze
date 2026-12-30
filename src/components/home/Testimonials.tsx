import type { Testimonial } from "@/content/types";

export function Testimonials({ items }: { items: Testimonial[] }) {
  return (
    <section id="words" className="words">
      <h2>What people said after</h2>
      <ul>
        {items.map((t) => (
          <li key={t.id}>
            <figure>
              <blockquote>{t.quote}</blockquote>
              <figcaption>
                {t.author}
                {t.context && <span>{t.context}</span>}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
