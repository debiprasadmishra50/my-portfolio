import type { IconName } from "@/content";
import { serviceIcons } from "../icons";

type ServiceIconProps = { name: IconName; className?: string };

/** A content icon by its allow-listed name. Decorative: the text next to it carries the meaning. */
export function ServiceIcon({ name, className = "size-5" }: ServiceIconProps) {
  const Icon = serviceIcons[name];
  return <Icon aria-hidden="true" className={className} strokeWidth={1.75} />;
}

const tileSizes = { sm: "size-10 [&_svg]:size-5", md: "size-12 [&_svg]:size-6", lg: "size-16 [&_svg]:size-8" } as const;

/** The icon on a soft blue-to-purple tile, the shared visual marker of services, goals and outcomes. */
export function IconTile({ name, size = "md" }: { name: IconName; size?: keyof typeof tileSizes }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-xl border border-line-strong bg-linear-to-br from-brand/15 to-brand-2/20 text-brand shadow-[0_8px_24px_-12px_var(--color-glow-brand)] ${tileSizes[size]}`}
    >
      <ServiceIcon name={name} className="" />
    </span>
  );
}
