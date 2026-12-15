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
