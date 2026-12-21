import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { profile } from "@/content";
import { SiteLink } from "@/components/ui/site-link";

const linkClass =
  "inline-flex min-h-11 items-center gap-2 font-medium text-brand underline-offset-4 hover:text-brand-2 hover:underline";

/** Authorship (who writes and delivers this service), with links to the about and projects sections. */
export function AuthorNote() {
  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-line bg-surface/70 p-6 sm:flex-row sm:items-center sm:p-8">
      {profile.photo ? (
        <Image
          src={profile.photo}
          alt={profile.photoAlt}
          width={112}
          height={112}
          className="size-24 shrink-0 rounded-full object-cover object-[center_20%] ring-2 ring-brand/40 ring-offset-4 ring-offset-surface sm:size-28"
        />
      ) : null}
      <div>
        <p className="text-lg font-semibold text-ink">{profile.name}</p>
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand">{profile.headline}</p>
        <p className="mt-3 max-w-2xl text-muted">
          {profile.summary} You work with me directly, from the first call to the hand-over.
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-6">
          <li>
            <SiteLink href="/#about" className={linkClass}>
              More about me
              <ArrowRight aria-hidden="true" className="size-4" />
            </SiteLink>
          </li>
          <li>
            <SiteLink href="/#projects" className={linkClass}>
              Projects I have shipped
              <ArrowRight aria-hidden="true" className="size-4" />
            </SiteLink>
          </li>
        </ul>
      </div>
    </div>
  );
}
