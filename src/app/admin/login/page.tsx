import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { LoginForm } from "@/components/admin/LoginForm";
import { supabaseConfig } from "@/lib/env";
import { signOut } from "@/services/admin/actions";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const { reason } = await searchParams;
  return (
    <main className="admin-login">
      <Link href="/" aria-label="Chef Blaze website">
        <Logo className="admin-login-logo" />
      </Link>
      {!supabaseConfig ? (
        <>
          <h1>Connect the database</h1>
          <p>The dashboard needs Supabase. The website itself is already working with sample content.</p>
          <ol>
            <li>Create a project at supabase.com.</li>
            <li>
              Run <code>supabase/migrations/0001_schema.sql</code> in its SQL editor.
            </li>
            <li>
              Copy <code>.env.example</code> to <code>.env.local</code> and add the project URL and publishable key.
            </li>
            <li>Restart the site, then come back to this page.</li>
          </ol>
          <p>The README has each step in detail.</p>
        </>
      ) : reason === "not-admin" ? (
        <>
          <h1>No access yet</h1>
          <p>You&rsquo;re signed in, but this account isn&rsquo;t on the admin list. The README shows how to add it.</p>
          <form action={signOut}>
            <button className="button button-main">Sign out</button>
          </form>
        </>
      ) : (
        <>
          <h1>Sign in</h1>
          <LoginForm />
        </>
      )}
    </main>
  );
}
