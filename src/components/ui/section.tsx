import type { ReactNode } from "react";
import { Container } from "./container";

type SectionProps = {
  id: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
};

/** Page section with a mono "drawing annotation" eyebrow and an h2 that labels the region. */
export function Section({ id, eyebrow, title, children }: SectionProps) {
  const titleId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={titleId} className="relative py-20 lg:py-28">
      <Container>
        <header data-reveal className="mb-12 max-w-3xl lg:mb-16">
          <p className="eyebrow flex items-center gap-3 text-brand">
            <span aria-hidden="true" className="h-px w-8 bg-brand" />
            {eyebrow}
          </p>
          <h2 id={titleId} className="mt-4 text-[clamp(1.75rem,4vw,2.75rem)] font-bold text-ink">
            {title}
          </h2>
        </header>
        {children}
      </Container>
    </section>
  );
}
