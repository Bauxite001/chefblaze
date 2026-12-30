import { supabaseConfig } from "./env";

export const MEDIA_BUCKET = "media";

export function mediaUrl(path: string) {
  if (!supabaseConfig) return "";
  const safe = path.split("/").map(encodeURIComponent).join("/");
  return `${supabaseConfig.url}/storage/v1/object/public/${MEDIA_BUCKET}/${safe}`;
}
