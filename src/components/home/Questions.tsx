import { DraftLabel } from "@/components/ui/DraftLabel";
import type { Faq } from "@/content/types";

export function Questions({ items, sample }: { items: Faq[]; sample: boolean }) {
  return (
    <section id="questions" className="questions">
      <div>
        <h2>Before you book</h2>
        {sample && <DraftLabel>Answers to come from him</DraftLabel>}
      </div>
      <div>
        {items.map((f) => (
          <details key={f.id}>
            <summary>{f.question}</summary>
            <p>{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
