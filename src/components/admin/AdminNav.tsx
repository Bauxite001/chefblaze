"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/profile", label: "Profile and contact" },
  { href: "/admin/experience", label: "Experience" },
  { href: "/admin/dishes", label: "Food he has cooked" },
  { href: "/admin/services", label: "Hire me for" },
  { href: "/admin/testimonials", label: "Testimonials" },
  { href: "/admin/questions", label: "Questions" },
];

export function AdminNav({ waiting }: { waiting: number }) {
  const path = usePathname();
  return (
    <ul>
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} aria-current={path.startsWith(l.href) ? "page" : undefined}>
            {l.label}
            {l.href === "/admin/enquiries" && waiting > 0 && <span className="admin-count">{waiting} new</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
