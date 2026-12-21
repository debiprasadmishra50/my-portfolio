import { categories, getService, profile, services } from "@/content";
import { ogSize, serviceCardImage } from "@/features/services/og/service-card-image";

// next-ok: NX-15 required by output: "export" (no Cache Components); one image per service, rendered at build time
export const dynamic = "force-static";
export const dynamicParams = false;

export const alt = "Service overview card";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

/** Per-service link-preview card: SEO title, the plain-English line, author and host. */
export default async function ServiceOpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const service = getService((await params).slug);
  if (!service) throw new Error("Unknown service slug");
  const category = categories.find((item) => item.id === service.category);
  return serviceCardImage({
    eyebrow: category?.title ?? "Service",
    title: service.seoTitle,
    text: service.plain,
    footer: `${profile.name} · ${profile.headline}`,
  });
}
