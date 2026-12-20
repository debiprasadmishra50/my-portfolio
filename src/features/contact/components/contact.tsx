import { Building2, CalendarClock, Github, Globe, Linkedin, Mail, MapPin, ShoppingBag, type LucideIcon } from "lucide-react";
import { profile, type SocialLink } from "@/content";
import { ButtonLink } from "@/components/ui/button-link";
import { CopyEmailButton } from "@/components/ui/copy-email-button";
import { EngagementBadges } from "@/components/ui/engagement-badges";
import { Frame } from "@/components/ui/frame";
import { Section } from "@/components/ui/section";
import { StatusDot } from "@/components/ui/status-dot";
import { ContactForm } from "./contact-form";

const socialIcons: Record<SocialLink["icon"], LucideIcon> = {
  linkedin: Linkedin,
  github: Github,
  gumroad: ShoppingBag,
  company: Building2,
};

function hostPath(url: string): string {
  const { hostname, pathname } = new URL(url);
  return `${hostname.replace(/^www\./, "")}${pathname.replace(/\/$/, "")}`;
}

export function Contact() {
  const at = profile.email.lastIndexOf("@");
  const emailLocal = profile.email.slice(0, at);
  const emailDomain = profile.email.slice(at);
  const { availability, booking } = profile;

  return (
    <Section id="contact" eyebrow="05 / Contact" title="Let's build something reliable">
      <div data-reveal>
        <Frame label="Title block">
          <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div className="relative p-6 sm:p-10">
              <p className="eyebrow text-brand">Email</p>
              <a
                href={`mailto:${profile.email}`}
                className="mt-3 block font-display text-[1.15rem] font-semibold text-ink transition-colors hover:text-brand sm:text-3xl lg:text-2xl xl:text-[2rem]"
              >
                {/* Only break point: before the "@" (never inside the local part or the domain). */}
                {emailLocal}
                <wbr />
                {emailDomain}
              </a>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href={`mailto:${profile.email}`} variant="primary">
                  <Mail aria-hidden="true" className="size-4" />
                  Send an email
                </ButtonLink>
                <CopyEmailButton email={profile.email} />
              </div>

              <div className="mt-10 border-t border-line pt-8">
                <p className="eyebrow text-brand">Schedule a call</p>
                <p className="mt-3 max-w-md text-muted">
                  {availability.status} <span aria-hidden="true">·</span> {availability.engagements.join(", ")}{" "}
                  <span aria-hidden="true">·</span> {availability.workMode}, {availability.region}
                </p>
                <ButtonLink href={booking.url} variant="primary" external className="mt-5">
                  <CalendarClock aria-hidden="true" className="size-4" />
                  {booking.label}
                  <span className="sr-only">(opens in a new tab)</span>
                </ButtonLink>
              </div>
            </div>

            <dl className="grid border-t border-line text-sm lg:border-t-0 lg:border-l">
              <div className="flex items-center gap-4 border-b border-line px-6 py-4 sm:px-8">
                <dt className="w-28 shrink-0 font-mono text-xs uppercase tracking-[0.14em] text-muted">Location</dt>
                <dd className="inline-flex items-center gap-2 text-ink">
                  <MapPin aria-hidden="true" className="size-4 text-brand" />
                  {profile.location}
                </dd>
              </div>
              <div className="flex items-start gap-4 border-b border-line px-6 py-4 sm:px-8">
                <dt className="w-28 shrink-0 pt-0.5 font-mono text-xs uppercase tracking-[0.14em] text-muted">Availability</dt>
                <dd className="min-w-0 text-ink">
                  <span className="inline-flex items-center gap-2.5 font-display text-base font-semibold text-available">
                    <StatusDot />
                    {availability.status}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-muted">
                    <Globe aria-hidden="true" className="size-4 text-brand" />
                    {availability.workMode} <span aria-hidden="true">·</span> {availability.region}
                  </span>
                  <EngagementBadges engagements={availability.engagements} className="mt-3" />
                </dd>
              </div>
              {profile.social.map((link) => {
                const Icon = socialIcons[link.icon];
                return (
                  <div key={link.url} className="flex items-center gap-4 border-b border-line px-6 py-2 last:border-b-0 sm:px-8">
                    <dt className="w-28 shrink-0 font-mono text-xs uppercase tracking-[0.14em] text-muted">{link.label}</dt>
                    <dd className="min-w-0">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 text-ink [overflow-wrap:anywhere] transition-colors hover:text-brand"
                      >
                        <Icon aria-hidden="true" className="size-4 shrink-0 text-brand" />
                        <span className="sr-only">
                          {link.platform ? `${link.label} (${link.platform})` : link.label}:{" "}
                        </span>
                        {hostPath(link.url)}
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

          <div className="border-t border-line p-6 sm:p-10">
            <h3 className="eyebrow text-brand">
              Send a message
            </h3>
            <p className="mt-3 max-w-xl text-muted">Prefer a form? Write here and the message lands straight in my inbox.</p>
            <div className="mt-6 max-w-3xl">
              <ContactForm fallbackEmail={profile.email} />
            </div>
          </div>
        </Frame>
      </div>
    </Section>
  );
}
