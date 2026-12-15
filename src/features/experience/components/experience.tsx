import { ChevronDown, MapPin } from "lucide-react";
import { experience, type ExperienceItem } from "@/content";
import { Section } from "@/components/ui/section";
import { formatPeriod } from "@/lib/dates";

const VISIBLE_HIGHLIGHTS = 3;

function Highlights({ items }: { items: string[] }) {
  const bullet = "relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-brand";
  const visible = items.slice(0, VISIBLE_HIGHLIGHTS);
  const rest = items.slice(VISIBLE_HIGHLIGHTS);
  return (
    <>
      <ul className="space-y-2.5 text-muted">
        {visible.map((item) => (
          <li key={item} className={bullet}>
            {item}
          </li>
        ))}
      </ul>
      {rest.length > 0 ? (
        <details className="group mt-2.5">
          <summary className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-brand [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Show {rest.length} more</span>
            <span className="hidden group-open:inline">Show less</span>
            <ChevronDown aria-hidden="true" className="size-4 transition-transform duration-200 group-open:rotate-180" />
          </summary>
          <ul className="mt-1 space-y-2.5 text-muted">
            {rest.map((item) => (
              <li key={item} className={bullet}>
                {item}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </>
  );
}

function Role({ item }: { item: ExperienceItem }) {
  const current = item.end === null;
  return (
    <li data-reveal className="relative grid gap-3 pb-12 pl-8 last:pb-0 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10 md:pl-0">
      <span
        aria-hidden="true"
        className={`absolute top-1.5 left-0 grid size-4 -translate-x-1/2 place-items-center rounded-full border-2 border-brand bg-bg md:left-[14.25rem] ${
          current ? "shadow-[0_0_0_6px_var(--color-glow-brand)]" : ""
        }`}
      >
        <span className={`size-1.5 rounded-full ${current ? "bg-brand-2" : "bg-brand"}`} />
      </span>
      <div className="md:pt-0.5 md:text-right">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand">{formatPeriod(item.start, item.end)}</p>
        <p className="mt-1 font-display text-lg font-semibold text-ink">{item.company}</p>
        <p className="inline-flex items-center gap-1 text-sm text-muted">
          <MapPin aria-hidden="true" className="size-3.5" />
          {item.location}
        </p>
      </div>
      <div className="md:pl-10">
        <h3 className="flex flex-wrap items-center gap-3 text-xl font-semibold text-ink sm:text-2xl">
          {item.role}
          {current ? (
            <span className="rounded-full border border-brand/40 bg-surface px-2.5 py-0.5 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-brand">
              Current
            </span>
          ) : null}
        </h3>
        <div className="mt-4 max-w-[70ch]">
          <Highlights items={item.highlights} />
        </div>
      </div>
    </li>
  );
}

export function Experience() {
  return (
    <Section id="experience" eyebrow="02 / Experience" title="From developer to architect">
      <ol className="relative before:absolute before:top-2 before:bottom-2 before:left-0 before:w-px before:bg-linear-to-b before:from-brand before:via-brand-2 before:to-transparent md:before:left-[14.25rem]">
        {experience.map((item) => (
          <Role key={`${item.company}-${item.role}`} item={item} />
        ))}
      </ol>
    </Section>
  );
}
