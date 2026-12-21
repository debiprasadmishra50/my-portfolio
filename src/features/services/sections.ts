import type { Service } from "@/content";

export type ServiceSectionId = "overview" | "packages" | "deliverables" | "timeline" | "faq" | "related";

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
  { id: "overview", label: "Overview", title: "Overview" },
  { id: "packages", label: "Packages", title: "Packages" },
  { id: "deliverables", label: "Deliverables", title: "What you get" },
  { id: "timeline", label: "Timeline", title: "Timeline" },
  { id: "faq", label: "FAQ", title: "Frequently asked questions", shownFor: (service) => service.faqs.length > 0 },
  {
    id: "related",
    label: "Related",
    title: "Related work",
    shownFor: (service) => service.relatedServices.length + service.relatedProjects.length > 0,
  },
];

/** The sections this service's page renders, in page order. */
export function serviceSections(service: Service): ServiceSection[] {
  return serviceSectionList.filter((section) => section.shownFor?.(service) ?? true);
}
