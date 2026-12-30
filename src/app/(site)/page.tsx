import { ExperienceStack } from "@/components/home/ExperienceStack";
import { Hero } from "@/components/home/Hero";
import { HireFor } from "@/components/home/HireFor";
import { Ignite } from "@/components/home/Ignite";
import { Questions } from "@/components/home/Questions";
import { Signature } from "@/components/home/Signature";
import { Testimonials } from "@/components/home/Testimonials";
import { SideIndex } from "@/components/layout/SideIndex";
import { Pill } from "@/components/ui/Pill";
import { siteUrl } from "@/lib/env";
import { getSiteContent } from "@/services/site-content";

export const revalidate = 300;

export default async function HomePage() {
  const { profile, dishes, experiences, services, testimonials, faqs, source } = await getSiteContent();
  const sample = source === "sample";
  const pictured = dishes.filter((d) => d.photo);
  const signature = pictured.filter((d) => d.featured);
  const shown = signature.length ? signature : pictured.slice(0, 4);
  const index = [
    { id: "top", label: "Fire" },
    shown.length > 0 && { id: "food", label: "Food" },
    experiences.length > 0 && { id: "experience", label: "Experience" },
    services.length > 0 && { id: "hire-for", label: "Hire me for" },
    testimonials.length > 0 && { id: "words", label: "Reviews" },
    faqs.length > 0 && { id: "questions", label: "Questions" },
  ].filter((i) => !!i);
  const person = { "@context": "https://schema.org", "@type": "Person", name: profile.fullName, alternateName: "Chef Blaze", jobTitle: "Chef", url: siteUrl, ...(profile.instagram && { sameAs: [`https://instagram.com/${profile.instagram}`] }) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <Hero headline={profile.headline} intro={profile.intro} sample={sample} />
      <Ignite text="Anyone can follow a recipe. I listen to the pan. Tell me who's coming and what the day means, and I'll cook them something they'll still be talking about at the next one.">
        <Pill href="/about">Who is Chef Blaze?</Pill>
      </Ignite>
      {shown.length > 0 && <Signature dishes={shown} sample={sample} />}
      {dishes.length > shown.length && (
        <div className="more">
          <Pill href="/dishes">See everything I&rsquo;ve cooked</Pill>
        </div>
      )}
      {experiences.length > 0 && <ExperienceStack items={experiences} sample={sample} />}
      {services.length > 0 && <HireFor services={services} sample={sample} />}
      {testimonials.length > 0 && <Testimonials items={testimonials} />}
      {faqs.length > 0 && <Questions items={faqs} sample={sample} />}
      <SideIndex items={index} />
    </>
  );
}
