import { ArrowRight, Check, Clock } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import type { ReactNode } from "react";
import { categories, getService, projects, type Service } from "@/content";
import { SectionRail } from "@/components/layout/section-rail";
import { Container } from "@/components/ui/container";
import { servicePath, servicesPath } from "@/lib/seo/services";
import { priceLabel } from "../price";
import { serviceSections, type ServiceSectionId } from "../sections";
import { PageIntro } from "./page-intro";
import { QuoteActions, QuoteCta } from "./quote-cta";
import { ServiceFaq } from "./service-faq";

type BlockProps = { section: { id: ServiceSectionId; title: string } | undefined; children: ReactNode };

/** One page section, or nothing when this service doesn't render it (see `serviceSections`). */
function Block({ section, children }: BlockProps) {
  if (!section) return null;
  const { id, title } = section;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-16">
      <h2 id={`${id}-title`} className="text-[clamp(1.5rem,3vw,2rem)] font-bold text-ink">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

const linkClass =
  "inline-flex min-h-11 items-center gap-2 font-medium text-brand underline-offset-4 hover:text-brand-2 hover:underline";

/** One service page: overview, packages, deliverables, timeline, FAQ, related work and the quote CTA. */
export function ServiceDetail({ service }: { service: Service }) {
  const category = categories.find((item) => item.id === service.category);
  const relatedServices = service.relatedServices.flatMap((slug) => getService(slug) ?? []);
  const relatedProjects = projects.filter((project) => service.relatedProjects.includes(project.slug));
  const sections = serviceSections(service);
  const section = (id: ServiceSectionId) => sections.find((item) => item.id === id);

  return (
    <Container className="py-10 lg:py-16">
      <SectionRail items={sections.map(({ id, label }) => ({ id, label }))} />
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-2 font-mono text-xs uppercase tracking-[0.12em] text-muted">
          <li>
            <Link href="/" className="inline-flex min-h-11 items-center hover:text-brand">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={servicesPath} className="inline-flex min-h-11 items-center hover:text-brand">
              Services
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <span aria-current="page" className="text-ink">
              {service.title}
            </span>
          </li>
        </ol>
      </nav>

      <div className="mt-6">
        <PageIntro eyebrow={category?.title ?? "Service"} title={service.title}>
          <p className="mt-5 text-lg text-muted">{service.summary}</p>
          <QuoteActions serviceSlug={service.slug} className="mt-8" />
        </PageIntro>
      </div>

      <Block section={section("overview")}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="space-y-4 text-ink">
            {service.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="rounded-sm border border-line bg-surface/70 p-6">
            <h3 className="eyebrow text-brand">Who it is for</h3>
            <ul className="mt-4 space-y-3">
              {service.audience.map((item) => (
                <li key={item} className="flex gap-3 text-sm text-ink">
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Block>

      <Block section={section("packages")}>
        <ul className="grid gap-5 md:grid-cols-2">
          {service.tiers.map((tier) => (
            <li key={tier.name} className="flex flex-col rounded-sm border border-line bg-surface/70 p-6">
              <h3 className="text-lg font-semibold text-ink">{tier.name}</h3>
              <p className="mt-3 flex-1 text-sm text-muted">{tier.summary}</p>
              <p className="mt-5 border-t border-line pt-4 font-mono text-sm text-ink">
                {priceLabel(tier.price)}
                {tier.price?.note ? <span className="block text-xs text-muted">{tier.price.note}</span> : null}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">All prices are in USD. Packages without a price are quoted per project.</p>
      </Block>

      <Block section={section("deliverables")}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {service.deliverables.map((item) => (
            <li key={item} className="flex gap-3 text-ink">
              <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand" />
              {item}
            </li>
          ))}
        </ul>
      </Block>

      <Block section={section("timeline")}>
        <p className="flex items-start gap-3 text-ink">
          <Clock aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand" />
          {service.timeline}
        </p>
      </Block>

      <Block section={section("faq")}>
        <ServiceFaq faqs={service.faqs} />
      </Block>

      <Block section={section("related")}>
        <div className="grid gap-10 md:grid-cols-2">
          {relatedServices.length > 0 ? (
            <div>
              <h3 className="eyebrow text-brand">Related services</h3>
              <ul className="mt-3">
                {relatedServices.map((related) => (
                  <li key={related.slug}>
                    <Link href={servicePath(related.slug) as Route} className={linkClass}>
                      {related.title}
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {relatedProjects.length > 0 ? (
            <div>
              <h3 className="eyebrow text-brand">Related projects</h3>
              <ul className="mt-3">
                {relatedProjects.map((project) => (
                  <li key={project.slug}>
                    <Link href="/#projects" className={linkClass}>
                      {project.title}
                      <span className="sr-only">(in the projects section)</span>
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </Block>

      <QuoteCta
        titleId="service-cta-title"
        serviceSlug={service.slug}
        title="Get a quote for this service"
        text="Share your goals, budget and timeline. This service is preselected in the form, and I reply by email."
      />
    </Container>
  );
}
