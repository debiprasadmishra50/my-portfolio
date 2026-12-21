import { ArrowRight } from "lucide-react";
import { projects, type Architecture } from "@/content";
import { SiteLink } from "@/components/ui/site-link";
import { HeroDiagram } from "./hero-diagram";

/** One tab's content: the diagram, its caption and a link to the project section that runs it. */
export function ArchitecturePanel({ architecture }: { architecture: Architecture }) {
  const project = projects.find((item) => item.slug === architecture.projectSlug);
  return (
    <>
      <HeroDiagram architecture={architecture} />
      <div className="mt-6 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p className="max-w-2xl text-sm text-muted">{architecture.caption}</p>
        {project ? (
          <SiteLink
            href={`/#${project.slug}-title`}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-brand hover:text-brand-2"
          >
            See the project: {project.title}
            <ArrowRight aria-hidden="true" className="size-4" />
          </SiteLink>
        ) : null}
      </div>
    </>
  );
}
