import { ArrowUpRight } from "lucide-react";
import { featuredProject, otherProjects, type Project } from "@/content";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Frame } from "@/components/ui/frame";
import { Section } from "@/components/ui/section";

function hostname(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "");
}

function TagList({ tags, className }: { tags: string[]; className: string }) {
  return (
    <ul aria-label="Technologies" className={`flex flex-wrap gap-1.5 ${className}`}>
      {tags.map((tag) => (
        <li key={tag}>
          <Badge>{tag}</Badge>
        </li>
      ))}
    </ul>
  );
}

function CaseStudy({ project }: { project: Project }) {
  return (
    <Frame label="Case study">
      <article aria-labelledby={`${project.slug}-title`} className="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="p-6 sm:p-10">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand">{project.role}</p>
          <h3 id={`${project.slug}-title`} className="mt-3 text-3xl font-bold text-ink sm:text-4xl">
            {project.title}
          </h3>
          <p className="mt-4 max-w-[62ch] text-muted sm:text-lg">{project.summary}</p>

          {project.patterns.length > 0 ? (
            <>
              <h4 className="eyebrow mt-8 text-muted">Architecture patterns</h4>
              <ul className="mt-3 flex flex-wrap gap-2">
                {project.patterns.map((pattern) => (
                  <li
                    key={pattern}
                    className="rounded-full border border-line-strong bg-bg/70 px-3 py-1 text-sm text-ink"
                  >
                    {pattern}
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <TagList tags={project.tags} className="mt-6" />

          {project.url ? (
            <ButtonLink href={project.url} variant="primary" external className="mt-8">
              Visit {hostname(project.url)}
              <ArrowUpRight aria-hidden="true" className="size-4" />
              <span className="sr-only">(opens in a new tab)</span>
            </ButtonLink>
          ) : null}
        </div>

        <dl className="grid grid-cols-2 gap-px border-t border-line bg-line lg:border-t-0 lg:border-l">
          {project.metrics.map((metric) => (
            <div key={metric.label} className="flex flex-col-reverse justify-center gap-1 bg-surface px-5 py-6 sm:px-8 sm:py-8">
              <dt className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted">{metric.label}</dt>
              <dd className="text-gradient font-display text-3xl font-bold sm:text-[2.5rem]">{metric.value}</dd>
            </div>
          ))}
        </dl>
      </article>
    </Frame>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article
      data-reveal
      aria-labelledby={`${project.slug}-title`}
      className="group relative flex h-full flex-col rounded-sm border border-line bg-surface/70 p-6 transition duration-200 hover:-translate-y-1 hover:border-brand/60 hover:shadow-[0_18px_50px_-20px_var(--color-glow-brand)]"
    >
      <div className="flex items-start justify-between gap-4">
        <span aria-hidden="true" className="font-mono text-xs text-muted">
          P-{String(index + 1).padStart(2, "0")}
        </span>
        <span aria-hidden="true" className="h-px flex-1 translate-y-2 bg-line" />
      </div>
      <h3 id={`${project.slug}-title`} className="mt-4 text-xl font-semibold text-ink">
        {project.title}
      </h3>
      <p className="mt-1 font-mono text-xs uppercase tracking-[0.12em] text-brand">{project.role}</p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{project.summary}</p>
      <TagList tags={project.tags} className="mt-5" />
      {project.url ? (
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-brand hover:underline"
        >
          {hostname(project.url)}
          <ArrowUpRight aria-hidden="true" className="size-4" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ) : null}
    </article>
  );
}

export function Projects() {
  return (
    <Section id="projects" eyebrow="03 / Projects" title="Selected work">
      <div data-reveal>
        <CaseStudy project={featuredProject} />
      </div>
      <ul className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {otherProjects.map((project, index) => (
          <li key={project.slug}>
            <ProjectCard project={project} index={index} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
