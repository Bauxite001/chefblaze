import Link from "next/link";
import { BurningLogo } from "@/components/fire/BurningLogo";
import { Pill } from "@/components/ui/Pill";
import { pages } from "@/content/pages";
import type { Profile } from "@/content/types";
import { whatsappLink } from "@/lib/whatsapp";

export function Footer({ profile }: { profile: Profile }) {
  const whatsapp = whatsappLink(profile.whatsapp, "Hello Chef Blaze, I'd like to hire you.");
  return (
    <footer className="footer">
      <div className="footer-call">
        <h2>Hungry for something better?</h2>
        <Pill href="/hire">Hire Chef Blaze</Pill>
      </div>
      <div className="footer-links">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          {pages.map((p) => (
            <li key={p.href}>
              <Link href={p.href}>{p.label}</Link>
            </li>
          ))}
          <li>
            <Link href="/hire">Hire</Link>
          </li>
        </ul>
        <ul>
          {whatsapp && (
            <li>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                WhatsApp<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          )}
          {profile.email && (
            <li>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </li>
          )}
          {profile.instagram && (
            <li>
              <a href={`https://instagram.com/${profile.instagram}`} target="_blank" rel="noopener noreferrer">
                Instagram<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          )}
          {profile.location && <li>{profile.location}</li>}
        </ul>
      </div>
      <BurningLogo heat={0.92} className="footer-logo" />
      <p className="footer-small">
        <span>
          {profile.fullName}, {new Date().getFullYear()}
        </span>
        <Link href="/credits">Photo credits</Link>
      </p>
    </footer>
  );
}
