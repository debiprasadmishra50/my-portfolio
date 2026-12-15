import { GraduationCap } from "lucide-react";
import { education, profile } from "@/content";
import { Frame } from "@/components/ui/frame";
import { Section } from "@/components/ui/section";

export function About() {
  return (
    <Section id="about" eyebrow="01 / About" title="Architecture that ships, and stays up">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
        <div data-reveal className="space-y-5 text-base text-muted sm:text-lg">
          {profile.about.map((paragraph) => (
            <p key={paragraph} className="max-w-[68ch] first:text-ink">
              {paragraph}
            </p>
          ))}
        </div>

        <div data-reveal className="space-y-8">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-line bg-line">
            {profile.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1.5 bg-surface px-4 py-5 sm:px-5">
                <dt className="text-sm leading-snug text-muted">{stat.label}</dt>
                <dd className="text-gradient font-display text-3xl font-bold">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <Frame label="Education" className="p-5 sm:p-6">
            <ul className="space-y-5">
              {education.map((item) => (
                <li key={item.credential} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-md border border-line bg-bg text-brand"
                  >
                    <GraduationCap className="size-4" />
                  </span>
                  <div>
                    <h3 className="font-sans text-base font-semibold tracking-normal text-ink">{item.credential}</h3>
                    <p className="text-sm text-muted">
                      {item.institution} <span aria-hidden="true">·</span> {item.period}
                    </p>
                    <ul className="mt-1.5 space-y-1 text-sm text-muted">
                      {item.details.map((detail) => (
                        <li key={detail}>{detail}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ul>
          </Frame>
        </div>
      </div>
    </Section>
  );
}
