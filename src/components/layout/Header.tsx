"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { Pill } from "@/components/ui/Pill";
import { pages } from "@/content/pages";

export function Header({ available }: { available: boolean }) {
  const path = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header className="header" data-solid={solid || open}>
      <Link href="/" className="header-logo" aria-label="Chef Blaze, home" onClick={() => setOpen(false)}>
        <Logo />
      </Link>
      <button type="button" className="header-toggle" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="nav" aria-label="Main" data-open={open}>
        <ul>
          {pages.map((p) => (
            <li key={p.href}>
              <Link href={p.href} aria-current={path === p.href || (p.href !== "/" && path.startsWith(`${p.href}/`)) ? "page" : undefined} onClick={() => setOpen(false)}>
                {p.label}
              </Link>
            </li>
          ))}
        </ul>
        <span className="burner" data-on={available}>
          {available ? "Taking bookings" : "Fully booked"}
        </span>
        <span onClick={() => setOpen(false)}>
          <Pill href="/hire">Hire me</Pill>
        </span>
      </nav>
    </header>
  );
}
