import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { Logo } from "@/components/brand/Logo";
import { signOut } from "@/services/admin/actions";
import { requireAdmin } from "@/services/admin/session";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { db } = await requireAdmin();
  const { count } = await db.from("enquiries").select("id", { count: "exact", head: true }).eq("is_handled", false);
  return (
    <div className="admin-shell">
      <nav className="admin-nav" aria-label="Dashboard">
        <Link href="/admin/enquiries" aria-label="Chef Blaze dashboard">
          <Logo className="admin-logo" />
        </Link>
        <AdminNav waiting={count ?? 0} />
        <div className="admin-nav-end">
          <a href="/" target="_blank" rel="noopener">
            View website
          </a>
          <form action={signOut}>
            <button className="admin-link">Sign out</button>
          </form>
        </div>
      </nav>
      <main className="admin-main">{children}</main>
    </div>
  );
}
