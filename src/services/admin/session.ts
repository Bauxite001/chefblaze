import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { supabaseConfig } from "@/lib/env";
import { serverClient } from "@/lib/supabase/server";

/** Call at the top of every admin page and every admin action. */
export const requireAdmin = cache(async () => {
  if (!supabaseConfig) redirect("/admin/login");
  const db = await serverClient();
  const { data } = await db.auth.getUser();
  if (!data.user) redirect("/admin/login");
  const { data: isAdmin } = await db.rpc("is_admin");
  if (isAdmin !== true) redirect("/admin/login?reason=not-admin");
  return { db, user: data.user };
});
