import { Clock } from "lucide-react";
import type { ServicePhase } from "@/content";

/**
 * Phases as a track of stages: an ordered list with dots on a gradient line, vertical on small screens and
 * horizontal from `md`. `summary` (the one-line timeline) stays as text above it.
 */
export function TimelineStrip({ phases, summary }: { phases: readonly ServicePhase[]; summary: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface/70 p-6 sm:p-8">
      <p className="flex items-start gap-3 font-medium text-ink">
        <Clock aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand" />
        {summary}
      </p>
      <div className="relative mt-8">
        <span
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[0.4375rem] w-0.5 rounded-full bg-linear-to-b from-brand to-brand-2 md:top-[0.4375rem] md:right-0 md:bottom-auto md:left-0 md:h-0.5 md:w-auto md:bg-linear-to-r"
        />
        <ol role="list" className="relative grid gap-6 md:auto-cols-fr md:grid-flow-col md:gap-4">
          {phases.map((phase, index) => (
            <li key={phase.label} className="flex gap-4 md:flex-col md:gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 rounded-full border-2 border-brand bg-bg shadow-[0_0_0_4px_var(--color-surface)] md:mt-0"
              />
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand">
                  <span className="sr-only">Phase {index + 1}, </span>
                  {phase.duration}
                </p>
                <p className="mt-1 font-semibold text-ink">{phase.label}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
