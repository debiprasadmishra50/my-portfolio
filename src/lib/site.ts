/** Production origin (Vercel). Canonical, sitemap, robots, Open Graph and JSON-LD URLs all use it. */
const productionUrl = "https://mishra-dp.vercel.app";

/** Public site origin. NEXT_PUBLIC_SITE_URL overrides it at build time (e.g. a custom domain later). */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || productionUrl).replace(/\/+$/, "");

/** In-page sections, in page order. Ids are the anchor targets; labels are navigation chrome. */
export const sections = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof sections)[number]["id"];

/** Route pages linked from the header and footer next to the section anchors. */
export const pageLinks = [{ href: "/services", label: "Services" }] as const;

export type PageLink = (typeof pageLinks)[number];

/** Link to an in-page section: a plain hash on the home page, `/#id` from any other page. */
export function sectionHref(id: string, pathname: string): string {
  return pathname === "/" ? `#${id}` : `/#${id}`;
}
