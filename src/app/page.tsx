import { profile } from "@/content";
import { SectionRail } from "@/components/layout/section-rail";
import { About } from "@/features/about";
import { Contact } from "@/features/contact";
import { Experience } from "@/features/experience";
import { Hero, WorkWithMe } from "@/features/home";
import { Projects } from "@/features/projects";
import { Skills } from "@/features/skills";
import { personalProfileUrls, personId } from "@/lib/seo/services";
import { sections, siteUrl } from "@/lib/site";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": personId,
  name: profile.name,
  jobTitle: profile.headline,
  description: profile.summary,
  knowsAbout: profile.knowsAbout,
  url: siteUrl,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: profile.location },
  image: profile.photo ? `${siteUrl}${profile.photo}` : undefined,
  sameAs: personalProfileUrls(),
};

export default function HomePage() {
  return (
    <>
      {/* Hidden while the hero is on screen. */}
      <SectionRail items={sections} afterSelector="#about" />
      <main id="main" tabIndex={-1} className="outline-none">
      <script
        type="application/ld+json"
        // react-ok: RX-02 JSON-LD from typed content via JSON.stringify; "<" escaped so it cannot close the tag
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <About />
      <Experience />
      <Projects />
      <Skills />
      <WorkWithMe />
      <Contact />
      </main>
    </>
  );
}
