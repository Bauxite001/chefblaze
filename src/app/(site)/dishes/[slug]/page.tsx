import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DraftLabel } from "@/components/ui/DraftLabel";
import { Pill } from "@/components/ui/Pill";
import { getSiteContent } from "@/services/site-content";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getSiteContent()).dishes.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const dish = (await getSiteContent()).dishes.find((d) => d.slug === slug);
  return dish ? { title: dish.name, description: `${dish.name}, cooked by Chef Blaze.`, alternates: { canonical: `/dishes/${slug}` } } : {};
}

export default async function DishPage({ params }: Props) {
  const { slug } = await params;
  const { dishes, source } = await getSiteContent();
  const at = dishes.findIndex((d) => d.slug === slug);
  const dish = dishes[at];
  if (!dish) notFound();
  const next = dishes[(at + 1) % dishes.length]!;
  return (
    <article className="dish">
      <div className="dish-side">
        <div className="dish-photo">{dish.photo ? <Image src={dish.photo.src} alt={dish.photo.alt} fill sizes="(max-width: 899px) 100vw, 55vw" loading="eager" fetchPriority="high" /> : <span>Photo to come</span>}</div>
      </div>
      <div className="dish-text">
        {dish.cuisine && <span className="tag">{dish.cuisine}</span>}
        <h1>{dish.name}</h1>
        {source === "sample" && <DraftLabel>Sample dish and photo</DraftLabel>}
        {dish.story.split(/\n\s*\n/).map((p, i) => p && <p key={i}>{p}</p>)}
        {(dish.occasion || dish.year) && <p className="dish-where">Served: {[dish.occasion, dish.year].filter(Boolean).join(", ")}</p>}
        {dish.ingredients.length > 0 && (
          <ul className="dish-ingredients" aria-label="Main ingredients">
            {dish.ingredients.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        )}
        <Pill href="/hire">Have me cook this for you</Pill>
        {next.id !== dish.id && (
          <p className="dish-next">
            Next: <Link href={`/dishes/${next.slug}`}>{next.name}</Link>
          </p>
        )}
      </div>
    </article>
  );
}
