import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { TOSS } from "@/components/home/toss";
import { sampleContent } from "@/content/sample";
import { period, slugify } from "@/lib/text";
import { dishSchema, enquirySchema, experienceSchema, fieldErrors, imagePath, profileSchema } from "@/lib/validation";
import { whatsappDigits, whatsappLink } from "@/lib/whatsapp";

const inPublic = (src: string) => existsSync(path.resolve(import.meta.dirname, "../public", src.replace(/^\//, "")));

describe("WhatsApp", () => {
  it.each([["+234 803 123 4567", "2348031234567"], ["0803 123 4567", "2348031234567"], ["00234-803-123-4567", "2348031234567"], ["", ""]])("reads %j", (typed, digits) => expect(whatsappDigits(typed)).toBe(digits));
  it("gives no link without a number", () => expect(whatsappLink("", "Hi")).toBeNull());
  it("keeps the message intact", () => expect(new URL(whatsappLink("2348031234567", "Rice & ₦?")!).searchParams.get("text")).toBe("Rice & ₦?"));
});

describe("text", () => {
  it.each([["Eba and Ẹ̀gúsí!", "eba-and-egusi"], ["  Jollof  ", "jollof"], ["🔥", "dish"]])("makes an address from %j", (name, slug) => expect(slugify(name)).toBe(slug));
  it.each([[2020, null, "2020 to now"], [2020, 2020, "2020"], [2018, 2020, "2018 to 2020"]] as const)("writes %s-%s", (a, b, out) => expect(period(a, b)).toBe(out));
});

describe("experience form", () => {
  const base = { role: "Head chef", place: "Kitchen", location: "", start_year: "2021", end_year: "", description: "", is_published: "on", sort_order: "" };
  it("treats an empty finish as still there", () => expect(experienceSchema.parse(base)).toMatchObject({ start_year: 2021, end_year: null, is_published: true }));
  it.each([[{ start_year: "" }, "start_year"], [{ start_year: "last year" }, "start_year"], [{ end_year: "2019" }, "end_year"], [{ role: " " }, "role"]])("points at the problem in %j", (change, field) => {
    const r = experienceSchema.safeParse({ ...base, ...change });
    expect(r.success).toBe(false);
    if (!r.success) expect(Object.keys(fieldErrors(r.error).fields!)).toEqual([field]);
  });
});

describe("dish form", () => {
  const base = { name: "Suya", cuisine: "", story: "", ingredients: "Beef, yaji ,, Onion\nBeef", occasion: "", cooked_year: "", image_path: "", image_alt: "", sort_order: "" };
  it("splits ingredients and drops blanks and repeats", () => expect(dishSchema.parse(base).ingredients).toEqual(["Beef", "yaji", "Onion"]));
  it("asks for a description when there is a photo", () => expect(dishSchema.safeParse({ ...base, image_path: "dishes/11111111-1111-4111-8111-111111111111.webp" }).success).toBe(false));
  it.each(["https://evil.example/a.webp", "../a.png", "gallery/11111111-1111-4111-8111-111111111111.webp"])("refuses the image path %s", (p) => expect(imagePath.safeParse(p).success).toBe(false));
});

describe("profile form", () => {
  const base = { full_name: "Agbo Precious", headline: "I cook with fire.", intro: "", bio: "", portrait_path: "", portrait_alt: "", location: "", whatsapp: "0803 123 4567", email: "", instagram: "https://www.instagram.com/chef.blaze/?hl=en" };
  it("tidies contact details", () => expect(profileSchema.parse(base)).toMatchObject({ whatsapp: "2348031234567", instagram: "chef.blaze", email: "", is_available: false }));
  it("refuses a broken email or number", () => {
    expect(profileSchema.safeParse({ ...base, email: "nope" }).success).toBe(false);
    expect(profileSchema.safeParse({ ...base, whatsapp: "123" }).success).toBe(false);
  });
});

describe("hire form", () => {
  const base = { name: "Ada", contact: "0803 123 4567", event_date: "", guests: "", message: "A dinner" };
  it("needs only a name, a contact and a message", () => expect(enquirySchema.parse(base)).toMatchObject({ kind: "", event_date: null, guests: null }));
  it.each([{ name: "" }, { contact: "x" }, { message: "" }, { guests: "0" }, { event_date: "soon" }])("refuses %j", (change) => expect(enquirySchema.safeParse({ ...base, ...change }).success).toBe(false));
});

describe("sample content", () => {
  it("has every picture it points to", () => {
    const photos = [...sampleContent.dishes, ...sampleContent.services].flatMap((d) => (d.photo ? [d.photo.src] : []));
    for (const src of [...photos, "/images/pan.webp", ...TOSS.map((t) => `/toss/${t.name}-turn.webp`)]) expect(inPublic(src), src).toBe(true);
  });
  it("invents no jobs, reviews or contact details", () => {
    expect(sampleContent.testimonials).toEqual([]);
    expect(sampleContent.profile).toMatchObject({ whatsapp: "", email: "", instagram: "" });
    for (const e of sampleContent.experiences) expect(e.place).toMatch(/^\[.*\]$/);
  });
});
