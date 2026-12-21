import { CalendarClock, FileText } from "lucide-react";
import { profile } from "@/content";
import { ButtonLink } from "@/components/ui/button-link";
import { quoteHref } from "../price";

type QuoteCtaProps = { title: string; text: string; serviceSlug?: string; titleId: string };

/** Closing call to action: request a quote (service preselected when given) or book a call. */
export function QuoteCta({ title, text, serviceSlug, titleId }: QuoteCtaProps) {
  return (
    <section aria-labelledby={titleId} className="mt-20 rounded-sm border border-line-strong bg-surface p-6 sm:p-10">
      <h2 id={titleId} className="text-[clamp(1.5rem,3vw,2rem)] font-bold text-ink">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-muted">{text}</p>
      <QuoteActions serviceSlug={serviceSlug} className="mt-6" />
    </section>
  );
}

/** "Request a quote" (service preselected when given) and "Book a call" buttons. */
export function QuoteActions({ serviceSlug, className = "" }: { serviceSlug?: string; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <ButtonLink href={quoteHref(serviceSlug)} variant="primary">
        <FileText aria-hidden="true" className="size-4" />
        Request a quote
      </ButtonLink>
      <ButtonLink href={profile.booking.url} variant="secondary" external>
        <CalendarClock aria-hidden="true" className="size-4" />
        {profile.booking.label}
        <span className="sr-only">(opens in a new tab)</span>
      </ButtonLink>
    </div>
  );
}
