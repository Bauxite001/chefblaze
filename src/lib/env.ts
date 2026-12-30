/** Public settings only. Nothing secret belongs in this app. */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";

export const supabaseConfig = url && key ? { url, key } : null;
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000").replace(/\/$/, "");
export const showDraftLabels = process.env.NEXT_PUBLIC_SHOW_DRAFT_LABELS !== "false";
