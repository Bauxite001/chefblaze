import type { Metadata } from "next";
import { Checkbox, Field } from "@/components/admin/Form";
import { ListEditor } from "@/components/admin/ListEditor";
import { PhotoField } from "@/components/admin/PhotoField";
import { deleteService, saveService } from "@/services/admin/actions";
import { requireAdmin } from "@/services/admin/session";

export const metadata: Metadata = { title: "Hire me for" };

export default async function ServicesPage() {
  const { db } = await requireAdmin();
  const { data, error } = await db.from("services").select("*").order("sort_order");
  if (error) throw new Error("Could not load this page");
  return (
    <ListEditor
      title="Hire me for"
      intro="The kinds of work you take on. They are also the choices on the Hire form."
      addTitle="Add a kind of work"
      addLabel="Add"
      rows={data}
      nameOf={(s) => s.name}
      save={saveService}
      remove={deleteService}
      fields={(s, position) => (
        <>
          <Field name="name" label="Name" hint="For example Private dinners." defaultValue={s?.name} maxLength={80} />
          <Field name="description" label="Description" multiline defaultValue={s?.description} maxLength={400} />
          <PhotoField name="image_path" label="Photo" folder="services" optional hint="Optional. Upright photos work best." defaultPath={s?.image_path} />
          <Field name="image_alt" label="Photo description" hint="For people who can't see the photo." defaultValue={s?.image_alt} maxLength={200} />
          <Checkbox name="is_published" label="Show on the website" defaultChecked={s?.is_published ?? true} />
          <Field name="sort_order" label="Position" hint="Lower numbers come first." inputMode="numeric" defaultValue={s?.sort_order ?? position} />
        </>
      )}
    />
  );
}
