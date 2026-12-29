import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { services } from "@/content/services";
import { site } from "@/content/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...services.map((s) => `/services/${s.slug}`), ...projects.map((p) => `/work/${p.slug}`)].map((u) => ({ url: site.url + u, changeFrequency: "monthly", priority: u ? 0.7 : 1 }));
}
