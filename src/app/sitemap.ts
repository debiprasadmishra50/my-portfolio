import type { MetadataRoute } from "next";
import { services } from "@/content";
import { quotePath, servicePath, servicesPath } from "@/lib/seo/services";
import { siteUrl } from "@/lib/site";

// next-ok: NX-15 required by output: "export" (no Cache Components)
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}${servicesPath}`, changeFrequency: "monthly", priority: 0.9 },
    ...services.map((service) => ({
      url: `${siteUrl}${servicePath(service.slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    // The canonical form page only; `?service=` variants are never listed.
    { url: `${siteUrl}${quotePath}`, changeFrequency: "yearly", priority: 0.6 },
  ];
}
