import { categories, profile } from "@/content";
import { ogSize, serviceCardImage } from "@/features/services/og/service-card-image";

// next-ok: NX-15 required by output: "export" (no Cache Components); the image is rendered once at build time
export const dynamic = "force-static";

export const alt = `Services by ${profile.name}`;
export const size = ogSize;
export const contentType = "image/png";

/** Link-preview card for the services hub. */
export default async function ServicesOpengraphImage() {
  return serviceCardImage({
    eyebrow: "Services · remote, worldwide",
    title: "Software architecture, AI agents and app development services",
    text: categories.map((category) => category.title).join(" · "),
    footer: `${profile.name} · ${profile.headline}`,
  });
}
