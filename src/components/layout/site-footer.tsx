import { ArrowUp, CalendarClock } from "lucide-react";
import type { Booking } from "@/content";
import { Container } from "@/components/ui/container";
import { SiteLink } from "@/components/ui/site-link";
import type { PageLink } from "@/lib/site";

type SiteFooterProps = { name: string; location: string; booking: Booking; pages: readonly PageLink[] };

export function SiteFooter({ name, location, booking, pages }: SiteFooterProps) {
  return (
    <footer className="border-t border-line py-8">
      <Container className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-sm text-muted">
          © {new Date().getFullYear()} {name} <span aria-hidden="true">·</span> {location}
        </p>
        <div className="flex flex-wrap items-center gap-x-6">
          {pages.map((page) => (
            <SiteLink
              key={page.href}
              href={page.href}
              className="inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-[0.16em] text-muted transition-colors hover:text-brand"
            >
              {page.label}
            </SiteLink>
          ))}
          <a
            href={booking.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-brand transition-colors hover:text-ink"
          >
            <CalendarClock aria-hidden="true" className="size-4" />
            {booking.label}
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <SiteLink
            href="#top"
            className="inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-muted transition-colors hover:text-brand"
          >
            <ArrowUp aria-hidden="true" className="size-4" />
            Back to top
          </SiteLink>
        </div>
      </Container>
    </footer>
  );
}
