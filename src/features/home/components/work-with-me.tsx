import { ArrowRight, FileText } from "lucide-react";
import { categories } from "@/content";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";

/** Short "Work with me" band on the home page pointing to the Services hub and the quote form. */
export function WorkWithMe() {
  return (
    <section aria-labelledby="work-with-me-title" className="py-12">
      <Container>
        <div data-reveal className="rounded-sm border border-line-strong bg-surface p-6 sm:p-10">
          <p className="eyebrow text-brand">Work with me</p>
          <h2 id="work-with-me-title" className="mt-3 text-[clamp(1.5rem,3vw,2.25rem)] font-bold text-ink">
            Freelance and contract services
          </h2>
          <p className="mt-3 max-w-2xl text-muted">
            {categories.map((category) => category.title).join(" · ")}. Fixed-scope packages or ongoing engagements, remote
            and worldwide.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/services" variant="primary">
              Explore services
              <ArrowRight aria-hidden="true" className="size-4" />
            </ButtonLink>
            <ButtonLink href="/request-quote" variant="secondary">
              <FileText aria-hidden="true" className="size-4" />
              Request a quote
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
