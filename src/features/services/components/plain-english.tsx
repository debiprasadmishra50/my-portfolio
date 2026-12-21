import { MessageCircle } from "lucide-react";
import type { IconName } from "@/content";
import { ServiceIcon } from "./service-icon";

/** "In plain English": what the service is, for a visitor with no technical background; the service icon as a watermark. */
export function PlainEnglish({ text, icon }: { text: string; icon: IconName }) {
  return (
    <aside
      aria-labelledby="plain-english-title"
      className="relative overflow-hidden rounded-2xl border border-line-strong bg-linear-to-br from-brand/10 via-surface to-brand-2/15 p-6 sm:p-8"
    >
      <span aria-hidden="true" className="absolute -top-16 -right-16 size-44 rounded-full bg-brand-2/15 blur-2xl" />
      <ServiceIcon name={icon} className="absolute -right-4 -bottom-6 size-36 text-brand/10" />
      <h2 id="plain-english-title" className="relative flex items-center gap-3 text-lg font-semibold text-ink">
        <span className="grid size-9 place-items-center rounded-full bg-brand-gradient text-on-brand">
          <MessageCircle aria-hidden="true" className="size-4" />
        </span>
        In plain English
      </h2>
      <p className="relative mt-4 text-lg leading-relaxed text-ink">{text}</p>
    </aside>
  );
}
