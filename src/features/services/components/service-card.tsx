import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import type { Service } from "@/content";
import { servicePath } from "@/lib/seo/services";
import { priceHint } from "../price";

/** Hub card: the title links to the service page; the whole card is the click target. */
export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="group relative flex h-full flex-col rounded-sm border border-line bg-surface/70 p-6 transition-colors focus-within:border-brand hover:border-brand">
      <h3 className="text-lg font-semibold text-ink">
        <Link
          href={servicePath(service.slug) as Route}
          className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-hover:text-brand"
        >
          {service.title}
        </Link>
      </h3>
      <p className="mt-3 flex-1 text-sm text-muted">{service.summary}</p>
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        <span className="font-mono text-xs uppercase tracking-[0.12em] text-ink">{priceHint(service)}</span>
        <ArrowRight aria-hidden="true" className="size-4 text-brand transition-transform group-hover:translate-x-0.5" />
      </div>
    </article>
  );
}
