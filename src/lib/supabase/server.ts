import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/database.types";
import { supabaseConfig } from "@/lib/env";

/** A client that acts as whoever is signed in, so row level security always applies. */
export async function serverClient() {
  if (!supabaseConfig) throw new Error("Supabase is not configured. See README.md.");
  const store = await cookies();
  return createServerClient<Database>(supabaseConfig.url, supabaseConfig.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (all) => {
        try {
          for (const { name, value, options } of all) store.set(name, value, options);
        } catch {
          // Server Components can't set cookies; proxy.ts refreshes the session instead.
        }
      },
    },
  });
}
