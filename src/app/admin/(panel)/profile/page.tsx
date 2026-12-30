import type { Metadata } from "next";
import { AdminForm, Checkbox, Field } from "@/components/admin/Form";
import { PhotoField } from "@/components/admin/PhotoField";
import { saveProfile } from "@/services/admin/actions";
import { requireAdmin } from "@/services/admin/session";

export const metadata: Metadata = { title: "Profile and contact" };

export default async function ProfilePage() {
  const { db } = await requireAdmin();
  const { data: p, error } = await db.from("profile").select("*").eq("id", 1).single();
  if (error) throw new Error("Could not load the profile");
  return (
    <>
      <h1>Profile and contact</h1>
      <AdminForm action={saveProfile} submitLabel="Save profile">
        <Field name="full_name" label="Full name" defaultValue={p.full_name} maxLength={80} />
        <Field name="headline" label="Headline" hint="The big words on the home page. Short is best." defaultValue={p.headline} maxLength={80} />
        <Field name="intro" label="Introduction" hint="One or two sentences under the headline." multiline defaultValue={p.intro} maxLength={400} />
        <Field name="bio" label="Your story" hint="For the About page. Leave an empty line between paragraphs." multiline rows={10} defaultValue={p.bio} maxLength={4000} />
        <PhotoField name="portrait_path" label="Portrait" folder="profile" optional hint="An upright photo of you, in chef whites or at the stove." defaultPath={p.portrait_path} />
        <Field name="portrait_alt" label="Photo description" hint="For people who can't see the photo." defaultValue={p.portrait_alt} maxLength={200} />
        <Checkbox name="is_available" label="Taking bookings" hint="Untick this when you're fully booked. The website will say so." defaultChecked={p.is_available} />
        <Field name="location" label="Where you're based" defaultValue={p.location} maxLength={120} />
        <Field name="whatsapp" label="WhatsApp number" hint="Adds a WhatsApp button to the website, so it will be public." inputMode="tel" defaultValue={p.whatsapp && `+${p.whatsapp}`} />
        <Field name="email" label="Email" hint="Shown on the website." type="email" defaultValue={p.email} />
        <Field name="instagram" label="Instagram username" defaultValue={p.instagram} maxLength={80} />
      </AdminForm>
    </>
  );
}
