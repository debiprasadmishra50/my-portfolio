import { ArrowDown, ArrowRight, CalendarClock, Download, MapPin } from "lucide-react";
import { architectures, featuredProject, profile } from "@/content";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Frame } from "@/components/ui/frame";
import { AvailabilityPanel } from "./availability-panel";
import { ArchitecturePanel } from "./architecture-panel";
import { ArchitectureTabs } from "./architecture-tabs";
import { PhotoSlot } from "./photo-slot";

const HERO_METRIC_COUNT = 4;

function splitName(name: string): [string, string] {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return ["", name];
  return [parts.slice(0, -1).join(" "), parts[parts.length - 1]];
}

export function Hero() {
  const [firstNames, lastName] = splitName(profile.name);
  const metrics = featuredProject.metrics.slice(0, HERO_METRIC_COUNT);
  const { booking } = profile;

  return (
    <section data-page-intro aria-labelledby="hero-title" className="relative pt-8 pb-16 sm:pt-14 lg:pt-20 lg:pb-24">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
          <div className="order-2 lg:order-1">
            <AvailabilityPanel availability={profile.availability} />
            <p className="eyebrow mt-6 flex items-center gap-2 text-brand">
              <MapPin aria-hidden="true" className="size-3.5" />
              {profile.location}
            </p>
            <h1 id="hero-title" className="mt-5 text-[clamp(2.75rem,9vw,5.25rem)] font-bold text-ink">
              {firstNames ? <span className="block">{firstNames}</span> : null}
              <span className="text-gradient block w-fit pb-1">{lastName}</span>
            </h1>
            <p className="mt-5 font-display text-xl font-medium text-ink sm:text-2xl">{profile.headline}</p>
            <p className="mt-4 max-w-xl text-base text-muted sm:text-lg">{profile.tagline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={booking.url} variant="primary" external>
                <CalendarClock aria-hidden="true" className="size-4" />
                {booking.label}
                <span className="sr-only">(opens in a new tab)</span>
              </ButtonLink>
              <ButtonLink href="#projects" variant="secondary">
                View projects
                <ArrowDown aria-hidden="true" className="size-4" />
              </ButtonLink>
              <ButtonLink href="#contact" variant="secondary">
                Get in touch
                <ArrowRight aria-hidden="true" className="size-4" />
              </ButtonLink>
            </div>
            {profile.cvs.length > 0 ? (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="eyebrow text-muted">Download CV</span>
                {profile.cvs.map((cv) => (
                  <ButtonLink key={cv.href} href={cv.href} variant="secondary" download>
                    <Download aria-hidden="true" className="size-4" />
                    {cv.label}
                    <span className="sr-only">(PDF)</span>
                  </ButtonLink>
                ))}
              </div>
            ) : null}
          </div>

          <div className="order-1 mx-auto w-full max-w-[12rem] sm:max-w-[15rem] lg:order-2 lg:max-w-sm">
            <Frame label="Fig. 01 — portrait" className="p-3 sm:p-4">
              <PhotoSlot src={profile.photo} alt={profile.photoAlt} />
              <dl
                aria-hidden="true"
                className="mt-3 hidden grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-line pt-3 font-mono text-[0.6875rem] uppercase tracking-wider sm:grid"
              >
                <dt className="text-muted">Drawn by</dt>
                <dd className="truncate text-ink">{profile.name}</dd>
                <dt className="text-muted">Role</dt>
                <dd className="text-pretty text-ink">{profile.headline}</dd>
              </dl>
            </Frame>
          </div>
        </div>

        <Frame label="Fig. 02 — reference architecture" className="mt-14 px-4 py-6 sm:px-8 sm:py-8 lg:mt-20">
          <ArchitectureTabs
            label="Reference architectures"
            tabs={architectures.map((architecture) => ({
              id: architecture.id,
              label: architecture.label,
              panel: <ArchitecturePanel architecture={architecture} />,
            }))}
          />
        </Frame>

        <div className="mt-6">
          <p className="eyebrow mb-3 text-muted">{featuredProject.title} · in production</p>
          <dl className="grid grid-cols-2 overflow-hidden rounded-sm border border-line bg-line gap-px lg:grid-cols-4">
            {metrics.map((metric) => (
              <div key={metric.label} className="flex flex-col-reverse gap-1 bg-bg/90 px-4 py-5 sm:px-6">
                <dt className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted">{metric.label}</dt>
                <dd className="text-gradient font-display text-3xl font-bold sm:text-4xl">{metric.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}
