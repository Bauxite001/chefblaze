import type { DishRow } from "@/lib/database.types";
import { saveDish } from "@/services/admin/actions";
import { AdminForm, Checkbox, Field } from "./Form";
import { PhotoField } from "./PhotoField";

export function DishForm({ dish }: { dish?: DishRow }) {
  return (
    <AdminForm action={saveDish} submitLabel={dish ? "Save dish" : "Add dish"}>
      {dish && <input type="hidden" name="id" value={dish.id} />}
      <Field name="name" label="Name of the dish" defaultValue={dish?.name} maxLength={80} />
      <PhotoField name="image_path" label="Photo" folder="dishes" optional hint="Your own photo of your own food. From directly above works best, with the plate filling the frame." defaultPath={dish?.image_path} />
      <Field name="image_alt" label="Photo description" hint="For people who can't see the photo." defaultValue={dish?.image_alt} maxLength={200} />
      <Field name="cuisine" label="Kind of food" hint="One or two words, for example Grill or Soup. Visitors can filter by it." defaultValue={dish?.cuisine} maxLength={40} />
      <Field name="story" label="The story" hint="Why you cook it, and what makes yours different." multiline defaultValue={dish?.story} maxLength={1500} />
      <Field name="ingredients" label="Main ingredients" hint="Separate them with commas. The first six circle the dish on the home page." multiline rows={2} defaultValue={dish?.ingredients.join(", ")} />
      <Field name="occasion" label="Where you served it" hint="Optional, for example A wedding for 200 in Abuja." defaultValue={dish?.occasion} maxLength={120} />
      <Field name="cooked_year" label="Year" hint="Optional." inputMode="numeric" defaultValue={dish?.cooked_year} maxLength={4} />
      <Checkbox name="is_featured" label="Signature dish" hint="Shown on the home page. Needs a photo." defaultChecked={dish?.is_featured} />
      <Checkbox name="is_published" label="Show on the website" defaultChecked={dish?.is_published ?? true} />
      <Field name="sort_order" label="Position" hint="Lower numbers come first." inputMode="numeric" defaultValue={dish?.sort_order ?? 0} />
    </AdminForm>
  );
}
