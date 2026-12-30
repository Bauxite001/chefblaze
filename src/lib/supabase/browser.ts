import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";
import { supabaseConfig } from "@/lib/env";

export function browserClient() {
  if (!supabaseConfig) throw new Error("Supabase is not configured. See README.md.");
  return createBrowserClient<Database>(supabaseConfig.url, supabaseConfig.key);
}
