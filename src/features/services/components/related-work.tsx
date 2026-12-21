import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import { getService, projects, type Service } from "@/content";
import { SiteLink } from "@/components/ui/site-link";
import { servicePath } from "@/lib/seo/services";

const linkClass =
  "inline-flex min-h-11 items-center gap-2 font-medium text-brand underline-offset-4 hover:text-brand-2 hover:underline";

/** Related services (internal links between service pages) and the projects where this work was done. */
export function RelatedWork({ service }: { service: Service }) {
  const relatedServices = service.relatedServices.flatMap((slug) => getService(slug) ?? []);
  const relatedProjects = projects.filter((project) => service.relatedProjects.includes(project.slug));
  return (
    <div className="grid gap-10 md:grid-cols-2">
      {relatedServices.length > 0 ? (
        <div>
          <h3 className="eyebrow text-brand">Related services</h3>
          <ul className="mt-3">
            {relatedServices.map((related) => (
              <li key={related.slug}>
                <Link href={servicePath(related.slug) as Route} className={linkClass}>
                  {related.title}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {relatedProjects.length > 0 ? (
        <div>
          <h3 className="eyebrow text-brand">Related projects</h3>
          <ul className="mt-3">
            {relatedProjects.map((project) => (
              <li key={project.slug}>
                <SiteLink href="/#projects" className={linkClass}>
                  {project.title}
                  <span className="sr-only">(in the projects section)</span>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </SiteLink>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
