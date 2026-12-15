import { ArrowRight } from "lucide-react";
import type { Availability, Booking } from "@/content";
import { StatusDot } from "@/components/ui/status-dot";

const sep = (
  <span aria-hidden="true" className="opacity-70">
    ·
  </span>
);

/** Site-wide strip above the header: work status, engagement types (md+), work mode and a booking link. Scrolls away. */
export function AvailabilityBar({ availability, booking }: { availability: Availability; booking: Booking }) {
  return (
    <aside aria-label="Availability" className="bg-brand-gradient text-on-brand">
      <div className="mx-auto flex min-h-11 w-full max-w-6xl flex-wrap items-center justify-center gap-x-1.5 px-4 sm:gap-x-2 text-xs sm:px-6 sm:text-sm lg:px-8">
        <strong className="inline-flex items-center gap-1.5 rounded-full bg-bg px-2 py-0.5 sm:px-2.5 font-semibold text-available">
          <StatusDot />
          {availability.status}
        </strong>
        <span aria-hidden="true" className="hidden opacity-70 md:inline">
          ·
        </span>
        <span className="hidden md:inline">{availability.engagements.join(" · ")}</span>
        <span aria-hidden="true" className="hidden opacity-70 md:inline">
          ·
        </span>
        <span>
          {availability.workMode}, {availability.region}
        </span>
        {sep}
        <a
          href={booking.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1 font-semibold underline decoration-on-brand/50 underline-offset-4 hover:decoration-on-brand focus-visible:outline-on-brand"
        >
          {booking.label}
          <ArrowRight aria-hidden="true" className="size-3.5" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </aside>
  );
}
