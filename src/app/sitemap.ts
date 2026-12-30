import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";
import { getSiteContent } from "@/services/site-content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { dishes, source } = await getSiteContent();
  const pages = ["", "/dishes", "/about", "/hire", ...(source === "database" ? dishes.map((d) => `/dishes/${d.slug}`) : [])];
  return pages.map((path) => ({ url: `${siteUrl}${path}`, changeFrequency: "weekly", priority: path ? 0.7 : 1 }));
}
