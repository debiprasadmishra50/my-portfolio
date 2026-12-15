import { Globe } from "lucide-react";
import type { Availability } from "@/content";
import { EngagementBadges } from "@/components/ui/engagement-badges";
import { StatusDot } from "@/components/ui/status-dot";

/** Hero call-out: work status with a live dot, work mode and region, engagement types as chips. */
export function AvailabilityPanel({ availability }: { availability: Availability }) {
  return (
    <div className="bg-brand-gradient w-fit max-w-full rounded-xl p-px shadow-[0_0_44px_-10px_var(--color-glow-brand-2)]">
      <div className="rounded-[calc(0.75rem-1px)] bg-bg/95 px-4 py-3.5 sm:px-5 sm:py-4">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-3 font-display text-lg font-semibold text-available sm:text-xl">
            <StatusDot size="lg" />
            {availability.status}
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted">
            <Globe aria-hidden="true" className="size-4 text-brand" />
            {availability.workMode} <span aria-hidden="true">·</span> {availability.region}
          </span>
        </p>
        <EngagementBadges engagements={availability.engagements} className="mt-3" />
      </div>
    </div>
  );
}
