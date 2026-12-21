import { FileText } from "lucide-react";
import { servicesByCategory } from "@/content";
import { SectionRail } from "@/components/layout/section-rail";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { SiteLink } from "@/components/ui/site-link";
import { quoteHref } from "../price";
import { CategoryGroup } from "./category-group";
import { PageIntro } from "./page-intro";
import { QuoteCta } from "./quote-cta";

/** /services: every category with its services, Career & training set apart, and quote CTAs. */
export function ServicesHub() {
  const groups = servicesByCategory();
  return (
    <Container className="py-14 lg:py-20">
      <SectionRail items={groups.map(({ category }) => ({ id: category.id, label: category.navLabel ?? category.title }))} />
      <PageIntro eyebrow="Services · freelance & contract" title="Architecture, AI and product engineering services">
        <p className="mt-5 text-lg text-muted">
          I work with founders, CTOs and agencies worldwide as a freelance software architect and technical lead: designing
          systems, building AI and Web3 products, and getting them to production. Pick a service below, or describe what you
          need and I will suggest the right fit.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={quoteHref()} variant="primary">
            <FileText aria-hidden="true" className="size-4" />
            Request a quote
          </ButtonLink>
        </div>
        <nav aria-label="Service categories" className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {groups.map(({ category }) => (
              <li key={category.id}>
                <SiteLink
                  href={`#${category.id}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm text-ink transition-colors hover:border-brand hover:text-brand"
                >
                  {category.title}
                </SiteLink>
              </li>
            ))}
          </ul>
        </nav>
      </PageIntro>

      {groups.map(({ category, services }, index) => (
        <CategoryGroup key={category.id} category={category} services={services} index={index} />
      ))}

      <QuoteCta
        titleId="services-cta-title"
        title="Not sure which service fits?"
        text="Describe the problem, your budget and your timeline. I reply by email with how I would approach it and what it would take."
      />
    </Container>
  );
}
