import { Info } from "lucide-react";
import type { Service, ServiceCategory } from "@/content";
import { ServiceCard } from "./service-card";

type CategoryGroupProps = { category: ServiceCategory; services: Service[]; index: number };

/** One category on the hub: h2, blurb, optional audience note, and a grid of service cards. */
export function CategoryGroup({ category, services, index }: CategoryGroupProps) {
  const titleId = `category-${category.id}-title`;
  const separate = Boolean(category.audienceNote);
  return (
    <section
      id={category.id}
      aria-labelledby={titleId}
      className={separate ? "mt-20 border-t-2 border-dashed border-line-strong pt-14" : "mt-16"}
    >
      <p className="eyebrow text-brand">
        {String(index + 1).padStart(2, "0")} / {category.title}
      </p>
      <h2 id={titleId} className="mt-3 text-[clamp(1.5rem,3vw,2.125rem)] font-bold text-ink">
        {category.title}
      </h2>
      <p className="mt-3 max-w-3xl text-muted">{category.blurb}</p>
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
