import { ArrowRight, MessageSquareText } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import { getService, type ServiceGoal } from "@/content";
import { servicePath } from "@/lib/seo/services";
import { quoteHref } from "../price";
import { IconTile } from "./service-icon";

const linkClass = "text-sm text-brand underline-offset-4 hover:text-brand-2 hover:underline";

/** "What do you need?": plain-language goals, each linking to the services that meet it (crawlable links, no JS). */
export function GoalPicker({ goals }: { goals: readonly ServiceGoal[] }) {
  return (
    <section id="goals" aria-labelledby="goals-title" className="mt-24">
      <p className="eyebrow text-brand">Start here</p>
      <h2 id="goals-title" className="mt-3 text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold text-ink">
        What do you need?
      </h2>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        No technical knowledge needed. Pick the goal closest to yours and go straight to the right service.
      </p>
      <ul role="list" className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {goals.map((goal) => (
          <GoalCard key={goal.id} goal={goal} />
        ))}
        <OtherGoalCard />
      </ul>
    </section>
  );
}

/** One goal: icon, plain label and text, then links named after the services that meet it. */
function GoalCard({ goal }: { goal: ServiceGoal }) {
  const goalServices = goal.services.flatMap((slug) => getService(slug) ?? []);
  return (
    <li className="flex flex-col rounded-2xl border border-line bg-linear-to-b from-surface to-bg p-6 transition-colors hover:border-brand">
      <IconTile name={goal.icon} />
      <h3 className="mt-4 text-lg font-semibold text-ink">{goal.label}</h3>
      <p className="mt-2 mb-5 text-sm text-muted">{goal.text}</p>
      <ul role="list" className="border-t border-line pt-3">
        {goalServices.map((service) => (
          <li key={service.slug}>
            <Link
              href={servicePath(service.slug) as Route}
              className={`flex min-h-11 items-center gap-2 py-1 leading-snug font-medium ${linkClass}`}
            >
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              {service.title}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}

/** Catch-all for visitors whose goal is not listed: straight to the quote form. */
function OtherGoalCard() {
  return (
    <li className="flex flex-col justify-between rounded-2xl border border-dashed border-line-strong bg-linear-to-br from-brand/10 to-brand-2/15 p-6">
      <div>
        <span
          aria-hidden="true"
          className="grid size-12 place-items-center rounded-xl bg-brand-gradient text-on-brand shadow-[0_8px_24px_-12px_var(--color-glow-brand-2)]"
        >
          <MessageSquareText className="size-6" />
        </span>
        <h3 className="mt-4 text-lg font-semibold text-ink">Something else?</h3>
        <p className="mt-2 text-sm text-muted">Describe it in your own words and I will suggest the right fit.</p>
      </div>
      <Link href={quoteHref() as Route} className={`mt-5 inline-flex min-h-11 items-center gap-2 font-semibold ${linkClass}`}>
        Tell me what you need
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </li>
  );
}
