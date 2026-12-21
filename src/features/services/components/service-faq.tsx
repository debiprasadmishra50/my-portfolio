import { ChevronDown } from "lucide-react";
import type { ServiceFaq as Faq } from "@/content";

/** FAQ as native disclosures: keyboard and screen-reader support come from <details>/<summary>. */
export function ServiceFaq({ faqs }: { faqs: readonly Faq[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-surface/70">
      {faqs.map((faq) => (
        <details key={faq.q} className="group px-5 sm:px-6">
          <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
            <h3 className="text-base font-semibold">{faq.q}</h3>
            <ChevronDown
              aria-hidden="true"
              className="size-5 shrink-0 text-brand transition-transform duration-200 group-open:rotate-180"
            />
          </summary>
          <p className="pb-5 text-muted">{faq.a}</p>
        </details>
      ))}
    </div>
  );
}
