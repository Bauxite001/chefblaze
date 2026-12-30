"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { Database } from "@/lib/database.types";
import { supabaseConfig } from "@/lib/env";
import { MEDIA_BUCKET } from "@/lib/media";
import { serverClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/text";
import { dishSchema, experienceSchema, faqSchema, fieldErrors, id as idSchema, profileSchema, serviceSchema, testimonialSchema, type FormState } from "@/lib/validation";
import { requireAdmin } from "./session";

type Db = SupabaseClient<Database>;
type Listed = "experiences" | "services" | "testimonials" | "faqs";

function failed(error: { code?: string; message: string }): FormState {
  console.error("Admin save failed:", error.message);
  if (error.code === "42501") return { error: "This account isn't allowed to make changes." };
  return { error: "That didn't save. Check your connection and try again." };
}

/** The public pages are rebuilt straight away, so changes show on the next visit. */
function publish() {
  revalidatePath("/", "layout");
}

async function removeFile(db: Db, path: string | null | undefined) {
  if (!path) return;
  const { error } = await db.storage.from(MEDIA_BUCKET).remove([path]);
  if (error) console.error("Could not remove an unused photo:", error.message);
}

const optionalId = (form: FormData) => {
  const raw = form.get("id");
  return raw ? idSchema.parse(raw) : null;
};

/** Adds or updates one row of a simple list, and clears away a replaced photo. */
async function saveListed(table: Listed, schema: z.ZodType<Record<string, unknown>>, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fieldErrors(parsed.error);
  const id = optionalId(form);
  // The schema for each table has already checked the shape; the table name is one of a fixed set.
  const rows = db.from(table as "services");
  const values = parsed.data as Database["public"]["Tables"]["services"]["Insert"];
  if (id) {
    const before = table === "services" ? (await rows.select("image_path").eq("id", id).maybeSingle()).data : null;
    const { data, error } = await rows.update(values).eq("id", id).select("id");
    if (error) return failed(error);
    if (!data.length) return { error: "This entry no longer exists." };
    if (before && before.image_path !== values.image_path) await removeFile(db, before.image_path);
  } else {
    const { error } = await rows.insert(values);
    if (error) return failed(error);
  }
  publish();
  return { ok: id ? "Saved" : "Added" };
}

async function deleteListed(table: Listed, form: FormData) {
  const { db } = await requireAdmin();
  const { data, error } = await db.from(table as "services").delete().eq("id", idSchema.parse(form.get("id"))).select("*");
  if (error) throw new Error(failed(error).error);
  await removeFile(db, data[0]?.image_path);
  publish();
}

/* ---------- session ---------- */

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  if (!supabaseConfig) return { error: "Supabase isn't connected yet." };
  const parsed = z.object({ email: z.email(), password: z.string().min(1) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Enter your email address and password." };
  const db = await serverClient();
  const { error } = await db.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.status === 429 ? "Too many attempts. Wait a minute, then try again." : "That email and password don't match." };
  redirect("/admin");
}

export async function signOut() {
  const db = await serverClient();
  await db.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

/* ---------- profile ---------- */

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const parsed = profileSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fieldErrors(parsed.error);
  const { data: before } = await db.from("profile").select("portrait_path").eq("id", 1).maybeSingle();
  const { data, error } = await db.from("profile").update(parsed.data).eq("id", 1).select("id");
  if (error) return failed(error);
  if (!data.length) return { error: "The profile is missing. Run the database migration again." };
  if (before?.portrait_path !== parsed.data.portrait_path) await removeFile(db, before?.portrait_path);
  publish();
  return { ok: "Saved" };
}

/* ---------- dishes ---------- */

export async function saveDish(_: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const parsed = dishSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fieldErrors(parsed.error);
  const id = optionalId(form);
  if (id) {
    const { data: before } = await db.from("dishes").select("image_path").eq("id", id).maybeSingle();
    const { data, error } = await db.from("dishes").update(parsed.data).eq("id", id).select("id");
    if (error) return failed(error);
    if (!data.length) return { error: "This dish no longer exists." };
    if (before?.image_path !== parsed.data.image_path) await removeFile(db, before?.image_path);
  } else {
    // The web address is made from the name once, then kept, so shared links never break.
    const base = slugify(parsed.data.name);
    let { error } = await db.from("dishes").insert({ ...parsed.data, slug: base });
    if (error?.code === "23505") ({ error } = await db.from("dishes").insert({ ...parsed.data, slug: `${base}-${crypto.randomUUID().slice(0, 6)}` }));
    if (error) return failed(error);
  }
  publish();
  redirect("/admin/dishes");
}

export async function setDishFlag(form: FormData) {
  const { db } = await requireAdmin();
  const { id, field, value } = z.object({ id: idSchema, field: z.enum(["is_published", "is_featured"]), value: z.enum(["true", "false"]) }).parse(Object.fromEntries(form));
  const { error } = await db.from("dishes").update(field === "is_published" ? { is_published: value === "true" } : { is_featured: value === "true" }).eq("id", id);
  if (error) throw new Error(failed(error).error);
  publish();
}

export async function deleteDish(form: FormData) {
  const { db } = await requireAdmin();
  const { data, error } = await db.from("dishes").delete().eq("id", idSchema.parse(form.get("id"))).select("image_path");
  if (error) throw new Error(failed(error).error);
  await removeFile(db, data[0]?.image_path);
  publish();
}

/* ---------- experience, services, testimonials, questions ---------- */

export async function saveExperience(_: FormState, form: FormData) {
  return saveListed("experiences", experienceSchema, form);
}
export async function deleteExperience(form: FormData) {
  return deleteListed("experiences", form);
}
export async function saveService(_: FormState, form: FormData) {
  return saveListed("services", serviceSchema, form);
}
export async function deleteService(form: FormData) {
  return deleteListed("services", form);
}
export async function saveTestimonial(_: FormState, form: FormData) {
  return saveListed("testimonials", testimonialSchema, form);
}
export async function deleteTestimonial(form: FormData) {
  return deleteListed("testimonials", form);
}
export async function saveFaq(_: FormState, form: FormData) {
  return saveListed("faqs", faqSchema, form);
}
export async function deleteFaq(form: FormData) {
  return deleteListed("faqs", form);
}

/* ---------- enquiries ---------- */

export async function setEnquiryHandled(form: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("enquiries").update({ is_handled: form.get("value") === "true" }).eq("id", idSchema.parse(form.get("id")));
  if (error) throw new Error(failed(error).error);
  revalidatePath("/admin", "layout");
}

export async function deleteEnquiry(form: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("enquiries").delete().eq("id", idSchema.parse(form.get("id")));
  if (error) throw new Error(failed(error).error);
  revalidatePath("/admin", "layout");
}
