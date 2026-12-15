import { Building2, Github, Linkedin, Mail, MapPin, ShoppingBag, type LucideIcon } from "lucide-react";
import { profile, type SocialLink } from "@/content";
import { ButtonLink } from "@/components/ui/button-link";
import { CopyEmailButton } from "@/components/ui/copy-email-button";
import { Frame } from "@/components/ui/frame";
import { Section } from "@/components/ui/section";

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
            </div>

            <dl className="grid border-t border-line text-sm lg:border-t-0 lg:border-l">
              <div className="flex items-center gap-4 border-b border-line px-6 py-4 sm:px-8">
                <dt className="w-20 shrink-0 font-mono text-xs uppercase tracking-[0.14em] text-muted">Location</dt>
                <dd className="inline-flex items-center gap-2 text-ink">
                  <MapPin aria-hidden="true" className="size-4 text-brand" />
                  {profile.location}
                </dd>
              </div>
              {profile.social.map((link) => {
                const Icon = socialIcons[link.icon];
                return (
                  <div key={link.url} className="flex items-center gap-4 border-b border-line px-6 py-2 last:border-b-0 sm:px-8">
                    <dt className="w-20 shrink-0 font-mono text-xs uppercase tracking-[0.14em] text-muted">{link.label}</dt>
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
        </Frame>
      </div>
    </Section>
  );
}
