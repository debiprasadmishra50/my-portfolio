import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// next-ok: NX-15 required by output: "export" (no Cache Components)
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl}/`, changeFrequency: "monthly", priority: 1 }];
}
