import type { Metadata } from "next";
import { DishGrid } from "@/components/home/DishGrid";
import { DraftLabel } from "@/components/ui/DraftLabel";
import { getSiteContent } from "@/services/site-content";

export const revalidate = 300;
export const metadata: Metadata = { title: "Food I've cooked", description: "Dishes cooked by Chef Blaze.", alternates: { canonical: "/dishes" } };

export default async function DishesPage() {
  const { dishes, source } = await getSiteContent();
  return (
    <section className="page">
      <h1>Food I&rsquo;ve cooked</h1>
      {source === "sample" && <DraftLabel>Sample dishes and photos. Chef Blaze&rsquo;s own food goes here.</DraftLabel>}
      {dishes.length ? <DishGrid dishes={dishes} /> : <p>The first dishes are on their way.</p>}
    </section>
  );
}
