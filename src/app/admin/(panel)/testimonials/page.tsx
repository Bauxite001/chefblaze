import type { Metadata } from "next";
import { Checkbox, Field } from "@/components/admin/Form";
import { ListEditor } from "@/components/admin/ListEditor";
import { deleteTestimonial, saveTestimonial } from "@/services/admin/actions";
import { requireAdmin } from "@/services/admin/session";

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsPage() {
  const { db } = await requireAdmin();
  const { data, error } = await db.from("testimonials").select("*").order("sort_order");
  if (error) throw new Error("Could not load testimonials");
  return (
    <ListEditor
      title="Testimonials"
      intro="Real words from people you've cooked for. The section stays hidden until at least one is shown."
      addTitle="Add a testimonial"
      addLabel="Add testimonial"
      rows={data}
      nameOf={(t) => t.author}
      save={saveTestimonial}
      remove={deleteTestimonial}
      fields={(t, position) => (
        <>
          <Field name="quote" label="What they said" multiline defaultValue={t?.quote} maxLength={600} />
          <Field name="author" label="Their name" defaultValue={t?.author} maxLength={80} />
          <Field name="context" label="Detail" hint="Optional, for example the event or their job." defaultValue={t?.context} maxLength={120} />
          <Checkbox name="is_published" label="Show on the website" hint="Only tick this once the person has agreed." defaultChecked={t?.is_published} />
          <Field name="sort_order" label="Position" hint="Lower numbers come first." inputMode="numeric" defaultValue={t?.sort_order ?? position} />
        </>
      )}
    />
  );
}
