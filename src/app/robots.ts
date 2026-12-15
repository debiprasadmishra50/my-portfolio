import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// next-ok: NX-15 required by output: "export" (no Cache Components)
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
