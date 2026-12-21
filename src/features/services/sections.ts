import type { Service } from "@/content";

export type ServiceSectionId =
  | "how-it-works"
  | "outcomes"
  | "overview"
  | "packages"
  | "deliverables"
  | "timeline"
  | "glossary"
  | "faq"
  | "related"
  | "author";

type ServiceSection = {
  id: ServiceSectionId;
  /** Short label for the section rail. */
  label: string;
  /** The section's h2. */
  title: string;
  /** Rendered only for services where this holds; always rendered when absent. */
  shownFor?: (service: Service) => boolean;
};

/** Sections of a service page, in page order. The page and its section rail both read from this list. */
const serviceSectionList: readonly ServiceSection[] = [
  { id: "how-it-works", label: "How it works", title: "How it works" },
  { id: "outcomes", label: "Results", title: "What changes for you" },
  { id: "overview", label: "Details", title: "The technical detail" },
  { id: "packages", label: "Packages", title: "Packages" },
  { id: "deliverables", label: "Deliverables", title: "What you get" },
  { id: "timeline", label: "Timeline", title: "Timeline" },
  { id: "glossary", label: "Glossary", title: "Terms explained", shownFor: (service) => service.glossary.length > 0 },
  { id: "faq", label: "FAQ", title: "Frequently asked questions", shownFor: (service) => service.faqs.length > 0 },
  {
    id: "related",
    label: "Related",
    title: "Related work",
    shownFor: (service) => service.relatedServices.length + service.relatedProjects.length > 0,
  },
  { id: "author", label: "About me", title: "Who you will work with" },
];

/** The sections this service's page renders, in page order. */
export function serviceSections(service: Service): ServiceSection[] {
  return serviceSectionList.filter((section) => section.shownFor?.(service) ?? true);
}
