"use server";

import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { supabaseConfig } from "@/lib/env";
import { enquirySchema, fieldErrors, type FormState } from "@/lib/validation";

/** Saves a request to hire him. Runs as an anonymous visitor, who may add an enquiry but never read one. */
export async function sendEnquiry(_: FormState, form: FormData): Promise<FormState> {
  // People never see this field; scripts tend to fill it in.
  if (form.get("website")) return { ok: "Sent" };
  const parsed = enquirySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fieldErrors(parsed.error);
  if (!supabaseConfig) return { error: "This is a preview, so nothing was sent. Enquiries start working once the database is connected." };

  const db = createClient<Database>(supabaseConfig.url, supabaseConfig.key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await db.from("enquiries").insert(parsed.data);
  if (error) {
    console.error("Enquiry not saved:", error.message);
    return { error: "That didn't send. Check your connection and try again." };
  }
  return { ok: "Sent" };
}
