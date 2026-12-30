import type { Metadata } from "next";
import { Flames } from "@/components/fire/Flames";
import { HireForm } from "@/components/hire/HireForm";
import { DraftLabel } from "@/components/ui/DraftLabel";
import { Pill } from "@/components/ui/Pill";
import { whatsappLink } from "@/lib/whatsapp";
import { getSiteContent } from "@/services/site-content";

export const metadata: Metadata = { title: "Hire me", description: "Hire Chef Blaze. Tell him the date, the people and the plan.", alternates: { canonical: "/hire" } };

export default async function HirePage({ searchParams }: { searchParams: Promise<{ for?: string | string[] }> }) {
  const [{ profile, services, source }, query] = await Promise.all([getSiteContent(), searchParams]);
  const kinds = services.map((s) => s.name);
  const chosen = kinds.find((k) => k === query.for);
  const whatsapp = whatsappLink(profile.whatsapp, "Hello Chef Blaze, I'd like to hire you.");
  return (
    <section className="hire">
      <Flames className="hire-fire" heat={0.34} focus={0.2} />
      <div className="hire-intro">
        <h1>Put me on the fire</h1>
        <p>{profile.available ? "Tell me the date, the people and the plan. I'll come back to you with what I'd cook." : "I'm fully booked right now. Leave your details and I'll write when a date opens up."}</p>
        {whatsapp && (
          <Pill href={whatsapp} outside>
            Message me on WhatsApp
          </Pill>
        )}
        {profile.email && (
          <p>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
        )}
        {source === "sample" && <DraftLabel>His WhatsApp and email go here</DraftLabel>}
      </div>
      <HireForm kinds={kinds} chosen={chosen} />
    </section>
  );
}
