import { z } from "zod";
import { whatsappDigits } from "./whatsapp";

const text = (label: string, max: number) => z.string().trim().max(max, `${label} can be up to ${max} characters.`);
const required = (label: string, max: number) => text(label, max).min(1, `${label} is needed.`);
const checkbox = z.preprocess((v) => v === "on" || v === "true", z.boolean());
const blankIsNull = (v: unknown) => (v === "" || v == null ? null : v);
const order = z.preprocess((v) => (v === "" || v == null ? 0 : v), z.coerce.number("Position must be a number.").int("Position must be a whole number.").min(-9999).max(9999));
const year = (label: string) => z.coerce.number(`${label} must be a year, for example 2021.`).int().min(1950, `${label} must be a year, for example 2021.`).max(2100, `${label} must be a year, for example 2021.`);
const listed = { is_published: checkbox, sort_order: order };

/** Only paths this app creates: folder/uuid.ext. */
export const imagePath = z.string().regex(/^(dishes|services|profile)\/[0-9a-f-]{36}(-cutout)?\.(webp|jpg|png|avif)$/, "That image could not be used. Upload it again.");
const optionalImage = z.preprocess(blankIsNull, imagePath.nullable());
const altNeeded = "Describe the photo for people who can't see it.";

export const id = z.uuid();

export const profileSchema = z
  .object({
    full_name: required("The name", 80),
    headline: required("The headline", 80),
    intro: text("The introduction", 400),
    bio: text("The story", 4000),
    portrait_path: optionalImage,
    portrait_alt: text("The photo description", 200),
    location: text("The location", 120),
    is_available: checkbox,
    whatsapp: z.preprocess((v) => (typeof v === "string" ? whatsappDigits(v) : v), z.string().regex(/^(\d{8,15})?$/, "Write the full number, for example +234 803 123 4567.")),
    email: z.preprocess((v) => (typeof v === "string" ? v.trim() : v), z.union([z.literal(""), z.email("That doesn't look like an email address.")])),
    instagram: z.preprocess((v) => (typeof v === "string" ? v.trim().replace(/^.*instagram\.com\//, "").replace(/^@/, "").replace(/[/?].*$/, "") : v), z.string().regex(/^[A-Za-z0-9._]{0,30}$/, "Write just the username, for example chefblaze.")),
  })
  .refine((d) => !d.portrait_path || d.portrait_alt, { path: ["portrait_alt"], message: altNeeded });

export const experienceSchema = z
  .object({
    role: required("The role", 100),
    place: required("The place", 100),
    location: text("The location", 100),
    start_year: z.preprocess((v) => (v === "" || v == null ? Number.NaN : v), year("The starting year")),
    end_year: z.preprocess(blankIsNull, year("The finishing year").nullable()),
    description: text("The description", 800),
    ...listed,
  })
  .refine((d) => d.end_year === null || d.end_year >= d.start_year, { path: ["end_year"], message: "This is before the starting year." });

export const dishSchema = z
  .object({
    name: required("The name", 80),
    cuisine: text("The kind of food", 40),
    story: text("The story", 1500),
    ingredients: z.preprocess(
      (v) => (typeof v === "string" ? [...new Set(v.split(/[,\n]/).map((s) => s.trim()).filter(Boolean))] : v),
      z.array(z.string().max(40, "Keep each ingredient under 40 characters.")).max(20, "List up to 20 ingredients."),
    ),
    occasion: text("The occasion", 120),
    cooked_year: z.preprocess(blankIsNull, year("The year").nullable()),
    image_path: optionalImage,
    image_alt: text("The photo description", 200),
    is_featured: checkbox,
    ...listed,
  })
  .refine((d) => !d.image_path || d.image_alt, { path: ["image_alt"], message: altNeeded });

export const serviceSchema = z
  .object({ name: required("The name", 80), description: text("The description", 400), image_path: optionalImage, image_alt: text("The photo description", 200), ...listed })
  .refine((d) => !d.image_path || d.image_alt, { path: ["image_alt"], message: altNeeded });
export const testimonialSchema = z.object({ quote: required("The quote", 600), author: required("The person's name", 80), context: text("The detail", 120), ...listed });
export const faqSchema = z.object({ question: required("The question", 160), answer: required("The answer", 1000), ...listed });

export const enquirySchema = z.object({
  name: required("Your name", 80),
  contact: text("Your phone or email", 120).min(5, "Add a phone number or email so he can reply."),
  // Nothing arrives at all when no choice was made.
  kind: text("This", 80).default(""),
  event_date: z.preprocess(blankIsNull, z.iso.date("Choose a date.").nullable()),
  guests: z.preprocess(blankIsNull, z.coerce.number("Write a number, for example 40.").int("Write a whole number.").min(1, "Write a number, for example 40.").max(10000, "That's more than 10,000 people.").nullable()),
  message: required("A message", 1500),
});

export type FormState = { ok?: string; error?: string; fields?: Record<string, string>; whatsapp?: string | null };

export function fieldErrors(error: z.ZodError): FormState {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
  return { error: "Some details need another look.", fields };
}
