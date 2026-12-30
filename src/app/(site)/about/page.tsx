import type { Metadata } from "next";
import Image from "next/image";
import { Flames } from "@/components/fire/Flames";
import { ExperienceStack } from "@/components/home/ExperienceStack";
import { DraftLabel } from "@/components/ui/DraftLabel";
import { Pill } from "@/components/ui/Pill";
import { getSiteContent } from "@/services/site-content";

export const revalidate = 300;
export const metadata: Metadata = { title: "About", description: "Agbo Precious, the chef known as Chef Blaze.", alternates: { canonical: "/about" } };

export default async function AboutPage() {
  const { profile, experiences, source } = await getSiteContent();
  const sample = source === "sample";
  return (
    <>
      <section className="about">
        <div>
          <h1>{profile.fullName}</h1>
          <p className="about-known">Better known as Chef Blaze</p>
          {profile.bio.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <Pill href="/hire">Hire me</Pill>
        </div>
        <div className="about-portrait">
          {profile.portrait ? (
            <Image src={profile.portrait.src} alt={profile.portrait.alt} fill sizes="(max-width: 899px) 92vw, 42vw" loading="eager" />
          ) : (
            <>
              <Flames heat={0.8} focus={0.5} />
              <DraftLabel>His portrait goes here</DraftLabel>
            </>
          )}
        </div>
      </section>
      {experiences.length > 0 && <ExperienceStack items={experiences} sample={sample} />}
    </>
  );
}
