import { CalendarClock } from "lucide-react";
import { profile } from "@/content";
import { Container } from "@/components/ui/container";
import { Frame } from "@/components/ui/frame";
import { JsonLd } from "@/components/ui/json-ld";
import { QuoteForm } from "@/features/quote";
import { breadcrumbJsonLd, quoteMetadata, quotePath, servicesPath } from "@/lib/seo/services";

export const metadata = quoteMetadata();

export default function RequestQuotePage() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: servicesPath },
          { name: "Request a quote", path: quotePath },
        ])}
      />
      <Container className="py-14 lg:py-20">
        <header data-page-intro className="max-w-3xl">
          <p className="eyebrow flex items-center gap-3 text-brand">
            <span aria-hidden="true" className="h-px w-8 bg-brand" />
            Request a quote
          </p>
          <h1 className="mt-4 text-[clamp(2rem,5vw,3.25rem)] font-bold text-ink">Tell me about your project</h1>
          <p className="mt-5 text-lg text-muted">
            Pick the service closest to what you need, share a rough budget and timeline, and describe the problem. I reply by
            email with questions or a proposal. Prefer to talk?{" "}
            <a
              href={profile.booking.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-brand underline underline-offset-4 hover:text-brand-2"
            >
              <CalendarClock aria-hidden="true" className="size-4" />
              {profile.booking.label}
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            .
          </p>
        </header>
        <div className="mt-10 max-w-3xl">
          <Frame label="Quote request">
            <div className="p-6 sm:p-10">
              <QuoteForm fallbackEmail={profile.email} />
            </div>
          </Frame>
        </div>
      </Container>
    </main>
  );
}
