import { profile, ratingLevels, skills, type Rating } from "@/content";
import { Frame } from "@/components/ui/frame";
import { Section } from "@/components/ui/section";
import { StarRating } from "@/components/ui/star-rating";
import { nodeRadius } from "@/lib/constellation";
import { skillIconMap } from "../icon-map";
import { ConstellationMap } from "./constellation-map";
import { initials } from "@/lib/initials";

const LEGEND_RATINGS: Rating[] = [5, 4, 3, 2];


function Legend() {
  return (
    <div aria-hidden="true" className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-xs uppercase tracking-[0.12em] text-muted">
      <span>Node size = rating</span>
      {LEGEND_RATINGS.map((rating) => {
        const size = nodeRadius(rating) * 2;
        return (
          <span key={rating} className="inline-flex items-center gap-2">
            <svg width={size + 4} height={size + 4} viewBox={`0 0 ${size + 4} ${size + 4}`}>
              <circle
                cx={size / 2 + 2}
                cy={size / 2 + 2}
                r={size / 2}
                className="fill-surface stroke-brand"
                strokeWidth="1.5"
              />
            </svg>
            {ratingLevels[rating]}
          </span>
        );
      })}
      <span className="hidden xl:inline">· Hover a cluster to trace it</span>
    </div>
  );
}

export function Skills() {
  const total = skills.reduce((sum, group) => sum + group.skills.length, 0);
  return (
    <Section id="skills" eyebrow="04 / Skills" title="A constellation of skills">
      <div data-reveal className="hidden lg:block">
        <Frame label={`Fig. 03 — ${total} skills in ${skills.length} clusters`} className="px-6 pt-10 pb-6">
          <ConstellationMap initials={initials(profile.name)} />
          <div className="mt-4 border-t border-line pt-4">
            <Legend />
          </div>
        </Frame>
      </div>

      <ul className="grid gap-5 md:grid-cols-2 lg:mt-12 xl:grid-cols-3">
        {skills.map((group) => {
          const Icon = skillIconMap[group.icon];
          return (
            <li key={group.id} data-reveal>
              <article
                aria-labelledby={`skills-${group.id}`}
                className="h-full rounded-sm border border-line bg-surface/70 p-6 transition-colors duration-200 hover:border-brand/50"
              >
                <header className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-10 place-items-center rounded-md border border-line bg-bg text-brand-2 shadow-[0_0_24px_-6px_var(--color-glow-brand-2)]"
                  >
                    <Icon className="size-5" strokeWidth={1.75} />
                  </span>
                  <h3 id={`skills-${group.id}`} className="text-lg font-semibold text-ink">
                    {group.category}
                  </h3>
                </header>
                <ul className="mt-5 divide-y divide-line">
                  {group.skills.map((skill) => (
                    <li key={skill.label} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <span className="text-sm font-semibold text-ink">{skill.label}</span>
                        <span className="inline-flex items-center gap-2">
                          <StarRating rating={skill.rating} label={ratingLevels[skill.rating]} />
                          <span aria-hidden="true" className="w-[5.5rem] font-mono text-[0.6875rem] uppercase tracking-wider text-muted">
                            {ratingLevels[skill.rating]}
                          </span>
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{skill.items.join(" · ")}</p>
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
