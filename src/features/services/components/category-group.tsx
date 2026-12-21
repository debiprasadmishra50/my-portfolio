import { Info } from "lucide-react";
import type { Service, ServiceCategory } from "@/content";
import { CategoryMotif } from "./category-motif";
import { ServiceCard } from "./service-card";
import { IconTile } from "./service-icon";

type CategoryGroupProps = { category: ServiceCategory; services: Service[]; index: number };

/** One category on the hub: icon and motif, h2, plain-language line, technical blurb, optional audience note, cards. */
export function CategoryGroup({ category, services, index }: CategoryGroupProps) {
  const titleId = `category-${category.id}-title`;
  const separate = Boolean(category.audienceNote);
  return (
    <section
      id={category.id}
      aria-labelledby={titleId}
      className={separate ? "mt-24 border-t-2 border-dashed border-line-strong pt-16" : "mt-20"}
    >
      <div className="flex items-start justify-between gap-6">
        <div className="flex items-start gap-5">
          <IconTile name={category.icon} size="lg" />
          <div>
            <p className="eyebrow text-brand">
              {String(index + 1).padStart(2, "0")} / {category.navLabel ?? category.title}
            </p>
            <h2 id={titleId} className="mt-2 text-[clamp(1.5rem,3vw,2.125rem)] font-bold text-ink">
              {category.title}
            </h2>
          </div>
        </div>
        <CategoryMotif id={category.id} className="hidden h-20 w-40 shrink-0 opacity-80 md:block" />
      </div>
      <p className="mt-5 max-w-3xl text-lg text-ink">{category.plain}</p>
      <p className="mt-2 max-w-3xl text-sm text-muted">{category.blurb}</p>
      {category.audienceNote ? (
        <p className="mt-4 inline-flex items-start gap-2 rounded-md border border-line-strong bg-surface-2 px-3 py-2 text-sm text-ink">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
          {category.audienceNote}
        </p>
      ) : null}
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <li key={service.slug}>
            <ServiceCard service={service} />
          </li>
        ))}
      </ul>
    </section>
  );
}
