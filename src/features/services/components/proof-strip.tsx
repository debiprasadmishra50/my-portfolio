import type { Stat } from "@/content";

/** Track record from the profile's existing figures (nothing new or invented), as a definition list. */
export function ProofStrip({ stats }: { stats: readonly Stat[] }) {
  return (
    <section aria-labelledby="proof-title" className="mt-20">
      <h2 id="proof-title" className="sr-only">
        Track record
      </h2>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4 [&>div]:bg-surface">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col gap-2 p-6 sm:p-8">
            <dt className="order-2 text-sm text-muted">{stat.label}</dt>
            <dd className="order-1 text-gradient font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold leading-none">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
