import type { ServiceCategory } from "@/content";
import { ServiceIcon } from "./service-icon";

const radius = 38;

/** Where category `index` of `count` sits on the ring, in % of the square (first one at 12 o'clock). */
function ringPoint(index: number, count: number) {
  const angle = (-90 + (index * 360) / count) * (Math.PI / 180);
  return { x: 50 + radius * Math.cos(angle), y: 50 + radius * Math.sin(angle) };
}

/**
 * Decorative hub illustration: "your project" at the centre, wired to one node per service category. Hidden from
 * assistive tech; the category names are real links and headings further down the page.
 */
export function HubHeroArt({ categories }: { categories: readonly ServiceCategory[] }) {
  const points = categories.map((_, index) => ringPoint(index, categories.length));
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[26rem] select-none">
      <div className="absolute inset-[18%] rounded-full bg-linear-to-br from-glow-brand to-glow-brand-2 opacity-40 blur-3xl" />
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id="hub-art-line" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100">
            <stop offset="0%" stopColor="var(--color-brand)" />
            <stop offset="100%" stopColor="var(--color-brand-2)" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--color-line-strong)" strokeWidth="0.3" strokeDasharray="1 1.5" />
        <circle cx="50" cy="50" r={radius - 14} fill="none" stroke="var(--color-line)" strokeWidth="0.3" />
        {points.map((point, index) => (
          <line
            key={categories[index].id}
            x1="50"
            y1="50"
            x2={point.x}
            y2={point.y}
            stroke="url(#hub-art-line)"
            strokeWidth="0.5"
            strokeDasharray="2 2"
            className="animate-flow"
          />
        ))}
      </svg>
      <div className="absolute top-1/2 left-1/2 grid size-[30%] -translate-1/2 place-items-center rounded-full bg-brand-gradient p-3 text-center shadow-[0_0_0_10px_var(--color-bg),0_20px_60px_-15px_var(--color-glow-brand-2)]">
        <span className="font-display text-sm leading-tight font-semibold text-on-brand sm:text-base">Your project</span>
      </div>
      {categories.map((category, index) => (
        <div
          key={category.id}
          className="absolute flex -translate-1/2 flex-col items-center gap-1.5"
          style={{ left: `${points[index].x}%`, top: `${points[index].y}%` }}
        >
          <span className="grid size-12 place-items-center rounded-xl border border-line-strong bg-surface text-brand shadow-[0_8px_24px_-12px_var(--color-glow-brand)] sm:size-14">
            <ServiceIcon name={category.icon} className="size-6" />
          </span>
          <span className="rounded-full bg-bg/90 px-2 font-mono text-[0.625rem] tracking-[0.12em] whitespace-nowrap text-ink uppercase sm:text-[0.6875rem]">
            {category.navLabel ?? category.title}
          </span>
        </div>
      ))}
    </div>
  );
}
