import type { ServiceOutcome } from "@/content";
import { IconTile } from "./service-icon";

/** What changes for the client: icon cards, each with a short plain-language result. */
export function OutcomesGrid({ outcomes }: { outcomes: readonly ServiceOutcome[] }) {
  return (
    <ul role="list" className={`grid gap-5 sm:grid-cols-2 ${outcomes.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
      {outcomes.map((outcome) => (
        <li
          key={outcome.title}
          className="flex gap-4 rounded-2xl border border-line bg-linear-to-b from-surface to-bg p-6 sm:flex-col"
        >
          <IconTile name={outcome.icon} />
          <div>
            <h3 className="text-base font-semibold text-ink">{outcome.title}</h3>
            <p className="mt-2 text-sm text-muted">{outcome.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
