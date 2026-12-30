import type { Metadata } from "next";
import { Checkbox, Field } from "@/components/admin/Form";
import { ListEditor } from "@/components/admin/ListEditor";
import { period } from "@/lib/text";
import { deleteExperience, saveExperience } from "@/services/admin/actions";
import { requireAdmin } from "@/services/admin/session";

export const metadata: Metadata = { title: "Experience" };

export default async function ExperiencePage() {
  const { db } = await requireAdmin();
  const { data, error } = await db.from("experiences").select("*").order("sort_order").order("start_year", { ascending: false });
  if (error) throw new Error("Could not load experience");
  return (
    <ListEditor
      title="Experience"
      intro="Every kitchen, client and course. The first one here is the first one people see."
      addTitle="Add experience"
      addLabel="Add experience"
      rows={data}
      nameOf={(e) => `${e.role}, ${e.place} (${period(e.start_year, e.end_year)})`}
      save={saveExperience}
      remove={deleteExperience}
      fields={(e, position) => (
        <>
          <Field name="role" label="Your role" hint="For example Head chef, Line cook, Culinary student." defaultValue={e?.role} maxLength={100} />
          <Field name="place" label="Where" hint="The restaurant, hotel, client or school." defaultValue={e?.place} maxLength={100} />
          <Field name="location" label="City" defaultValue={e?.location} maxLength={100} />
          <Field name="start_year" label="Year you started" inputMode="numeric" defaultValue={e?.start_year} maxLength={4} />
          <Field name="end_year" label="Year you finished" hint="Leave empty if you still work there." inputMode="numeric" defaultValue={e?.end_year} maxLength={4} />
          <Field name="description" label="What you did" hint="What you ran or cooked, and one result you're proud of." multiline defaultValue={e?.description} maxLength={800} />
          <Checkbox name="is_published" label="Show on the website" defaultChecked={e?.is_published ?? true} />
          <Field name="sort_order" label="Position" hint="Lower numbers come first." inputMode="numeric" defaultValue={e?.sort_order ?? position} />
        </>
      )}
    />
  );
}
