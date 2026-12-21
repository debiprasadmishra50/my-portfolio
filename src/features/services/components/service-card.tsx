import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import type { Service } from "@/content";
import { servicePath } from "@/lib/seo/services";
import { priceHint } from "../price";
import { IconTile } from "./service-icon";

/** Hub card: icon, title (links to the service page) and the plain-English line; the whole card is the click target. */
export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-line bg-surface/70 p-6 transition duration-200 focus-within:border-brand hover:-translate-y-0.5 hover:border-brand hover:shadow-[0_18px_40px_-24px_var(--color-glow-brand-2)]">
      <IconTile name={service.icon} size="sm" />
      <h3 className="mt-5 text-lg font-semibold text-ink">
        <Link
          href={servicePath(service.slug) as Route}
          className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none group-hover:text-brand"
        >
          {service.title}
        </Link>
      </h3>
      <p className="mt-3 flex-1 text-sm text-muted">{service.plain}</p>
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        <span className="font-mono text-xs uppercase tracking-[0.12em] text-ink">{priceHint(service)}</span>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-brand">
          <span aria-hidden="true">Learn more</span>
          <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
}
