import { categories, goals, hubFaqs, profile, servicesByCategory, workProcess } from "@/content";
import { SectionRail } from "@/components/layout/section-rail";
import { Container } from "@/components/ui/container";
import { SiteLink } from "@/components/ui/site-link";
import { CategoryGroup } from "./category-group";
import { GoalPicker } from "./goal-picker";
import { HowItWorks } from "./how-it-works";
import { HubHeroArt } from "./hub-hero-art";
import { PageIntro } from "./page-intro";
import { ProofStrip } from "./proof-strip";
import { QuoteActions, QuoteCta } from "./quote-cta";
import { ServiceFaq } from "./service-faq";

const sectionHeading = "text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold text-ink";

/**
 * /services: hero with the category map, goal picker, track record, every category with its services (Career &
 * training set apart), how we work together, FAQ and quote CTAs.
 */
export function ServicesHub() {
  const groups = servicesByCategory();
  const railItems = [
    { id: "goals", label: "Start here" },
    ...groups.map(({ category }) => ({ id: category.id, label: category.navLabel ?? category.title })),
    { id: "process", label: "How we work" },
    { id: "faq", label: "FAQ" },
  ];
  return (
    <Container className="py-14 lg:py-20">
      <SectionRail items={railItems} />
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <PageIntro eyebrow="Services · remote, worldwide" title="Software architecture, AI agents and app development services">
          <p className="mt-5 text-lg text-muted">
            I help businesses plan, build and run software: websites and apps, AI assistants, blockchain products and the
            cloud they run on. Whether you are technical or not, tell me what you want to achieve and I will explain the
            options in plain words.
          </p>
          <QuoteActions className="mt-8" />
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
        <HubHeroArt categories={categories} />
      </div>

      <GoalPicker goals={goals} />
      <ProofStrip stats={profile.stats} />

      {groups.map(({ category, services }, index) => (
        <CategoryGroup key={category.id} category={category} services={services} index={index} />
      ))}

      <section id="process" aria-labelledby="process-title" className="mt-24">
        <p className="eyebrow text-brand">From first message to launch</p>
        <h2 id="process-title" className={`mt-3 ${sectionHeading}`}>
          How we work together
        </h2>
        <p className="mt-3 max-w-2xl text-lg text-muted">
          A simple, transparent process. You always know what happens next and what it costs.
        </p>
        <div className="mt-10 rounded-2xl border border-line bg-linear-to-br from-surface via-bg to-surface-2 p-6 sm:p-10">
          <HowItWorks steps={workProcess} />
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-title" className="mt-24">
        <h2 id="faq-title" className={sectionHeading}>
          Questions clients often ask
        </h2>
        <div className="mt-8">
          <ServiceFaq faqs={hubFaqs} />
        </div>
      </section>

      <QuoteCta
        titleId="services-cta-title"
        title="Not sure which service fits?"
        text="Describe the problem in your own words, with your budget and timeline. I reply by email with how I would approach it and what it would take."
      />
    </Container>
  );
}
