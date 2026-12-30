import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import { sampleContent } from "@/content/sample";
import type { Photo, SiteContent } from "@/content/types";
import type { Database } from "@/lib/database.types";
import { supabaseConfig } from "@/lib/env";
import { mediaUrl } from "@/lib/media";
import { period } from "@/lib/text";

const photo = (path: string | null, alt: string): Photo | null => (path ? { src: mediaUrl(path), alt } : null);

/** What the public website shows. Reads as an anonymous visitor, so row level security applies. */
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  if (!supabaseConfig) return sampleContent;
  const db = createClient<Database>(supabaseConfig.url, supabaseConfig.key, { auth: { persistSession: false, autoRefreshToken: false } });
  const [profile, experiences, dishes, services, testimonials, faqs] = await Promise.all([
    db.from("profile").select("*").eq("id", 1).maybeSingle(),
    db.from("experiences").select("*").eq("is_published", true).order("sort_order").order("start_year", { ascending: false }),
    db.from("dishes").select("*").eq("is_published", true).order("sort_order").order("name"),
    db.from("services").select("*").eq("is_published", true).order("sort_order"),
    db.from("testimonials").select("*").eq("is_published", true).order("sort_order"),
    db.from("faqs").select("*").eq("is_published", true).order("sort_order"),
  ]);
  const error = [profile, experiences, dishes, services, testimonials, faqs].find((r) => r.error)?.error;
  if (error || !profile.data) {
    console.error("Could not read site content from Supabase:", error?.message ?? "the profile row is missing");
    if (process.env.NEXT_PHASE === "phase-production-build")
      return { source: "database", profile: { ...sampleContent.profile, bio: [], location: "" }, experiences: [], dishes: [], services: [], testimonials: [], faqs: [] };
    // Next.js keeps serving the last good page instead of an empty one.
    throw new Error("Site content is unavailable");
  }
  const p = profile.data;
  return {
    source: "database",
    profile: {
      fullName: p.full_name,
      headline: p.headline,
      intro: p.intro,
      bio: p.bio.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
      portrait: photo(p.portrait_path, p.portrait_alt),
      location: p.location,
      available: p.is_available,
      whatsapp: p.whatsapp,
      email: p.email,
      instagram: p.instagram,
    },
    experiences: (experiences.data ?? []).map((e) => ({ id: e.id, role: e.role, place: e.place, location: e.location, period: period(e.start_year, e.end_year), description: e.description })),
    dishes: (dishes.data ?? []).map((d) => ({ id: d.id, slug: d.slug, name: d.name, cuisine: d.cuisine, story: d.story, ingredients: d.ingredients, occasion: d.occasion, year: d.cooked_year, photo: photo(d.image_path, d.image_alt), featured: d.is_featured })),
    services: (services.data ?? []).map((s) => ({ id: s.id, name: s.name, description: s.description, photo: photo(s.image_path, s.image_alt) })),
    testimonials: (testimonials.data ?? []).map(({ id, quote, author, context }) => ({ id, quote, author, context })),
    faqs: (faqs.data ?? []).map(({ id, question, answer }) => ({ id, question, answer })),
  };
});
