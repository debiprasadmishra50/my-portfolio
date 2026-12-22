<!-- codemap:generated -->
# my-portfolio — `./` · Next.js

Source root: `src/` · 107 source files · 10 test files · 0 migrations · config: eslint.config.mjs, next.config.ts, playwright.config.ts, postcss.config.mjs

## Pages

| URL | File |
|---|---|
| `/` | `src/app/page.tsx` |
| `/request-quote` | `src/app/request-quote/page.tsx` |
| `/services` | `src/app/services/page.tsx` |
| `/services/[slug]` | `src/app/services/[slug]/page.tsx` |

## Modules

### api — `api/`
Responsibility: Vercel Functions outside the static export: `POST /api/contact` and `POST /api/quote` validate the forms and email the owner through Gmail SMTP
Depends on: —

- other
  - `contact.ts` — POST-only Vercel Function: checks the JSON body, drops honeypot submissions with a 200, and sends one mail via nodemailer
  - `quote.ts` — POST-only Vercel Function for the quote form: the shared mail handler with the service slug checked against the content

### app — `src/app/`
Responsibility: root layout (metadata, html shell), the home route, and the error, not-found and global-error boundaries
Depends on: lib, components, content, features/services, features/about, features/contact, features/experience, features/home, features/projects, features/skills, features/quote

- routes
  - `error.tsx` — route-level error boundary with a retry action
  - `layout.tsx` — root layout: page metadata from the profile content, the html/body shell and the Vercel Web Analytics component
  - `not-found.tsx` — 404 page with a link back to home
  - `page.tsx` — home page composing the home feature
  - `request-quote/page.tsx` — page /request-quote: the quote form with its breadcrumb and JSON-LD
  - `services/[slug]/page.tsx` — one static page per service (`generateStaticParams`, `dynamicParams = false`) with its metadata and JSON-LD
  - `services/page.tsx` — /services hub page: its metadata and the services hub
- services
  - `services/[slug]/opengraph-image.tsx` — build-time 1200x630 Open Graph image for one service, drawn from its content
  - `services/opengraph-image.tsx` — build-time Open Graph image for the /services hub
- components
  - `global-error.tsx` — last-resort error boundary that renders its own html/body
  - `opengraph-image.tsx` — site Open Graph image, rendered once at build time from the profile content
- other
  - `robots.ts` — robots.txt for the static export
  - `sitemap.ts` — sitemap.xml listing the home page

### components — `src/components/`
Responsibility: shared site chrome (availability bar, header, footer) and the UI primitives in `ui/`
Depends on: lib, content

- components
  - `layout/availability-bar.tsx` — site-wide availability strip above the header: status, engagement types, work mode and the booking link
  - `layout/scroll-progress.tsx` — reading-progress bar; `scrollFraction` is the pure 0–1 calculation behind it
  - `layout/section-rail.tsx` — side rail of section links that marks the active section; appears after the home hero
  - `layout/site-footer.tsx` — site footer with the name and location
  - `layout/site-header.tsx` — sticky header: section nav with active-section highlight, theme switch and a mobile disclosure menu
  - `ui/*` — 17 files: back-to-top, badge, blueprint-grid, button-link, combobox, container, copy-email-button, engagement-badges, frame, json-ld, reveal-controller, section, … (shared primitives; `combobox.tsx` is the in-house WAI-ARIA combobox behind the quote form's service picker)

### content — `src/content/`
Responsibility: single source of all portfolio content; Zod schemas validate it at module load
Depends on: —

- other
  - `architectures.ts` — Zod schema and validated data for the hero's reference architectures: lanes, edges and the project each tab links to
  - `education.ts` — education entries: Zod schema, type and validated data
  - `experience.ts` — work experience entries: Zod schema, type and validated data
  - `index.ts` — public API of the home feature (exports Hero)
  - `profile.ts` — owner profile (name, headline, summary, about, knowsAbout, contact): Zod schema, type and validated data
  - `projects.ts` — portfolio projects: Zod schema, type and validated data
  - `services.ts` — service catalogue (categories, services, tiers, FAQs) as typed data validated by Zod at load; imports only `zod` because the `api/quote` function bundles it
  - `skills.ts` — skill groups: Zod schema, type and validated data

### features/about — `src/features/about/`
Responsibility: About section: profile copy and headline metrics
Depends on: components, content

- components
  - `components/about.tsx` — About section: profile copy and headline metrics
- other
  - `index.ts` — public API of the about feature (exports About)

### features/contact — `src/features/contact/`
Responsibility: Contact section: mailto call to action, social links and copy-email, plus the contact form that posts to `/api/contact`
Depends on: components, lib, content

- components
  - `components/contact-form.tsx` — client form: shared-schema validation with per-field errors, sending, success and error states, and the mailto fallback
  - `components/contact.tsx` — Contact section with the mailto call to action and social links
- other
  - `index.ts` — public API of the contact feature (exports Contact)

### features/experience — `src/features/experience/`
Responsibility: Experience section: vertical timeline of roles with highlights
Depends on: content, components, lib

- components
  - `components/experience.tsx` — Experience section: vertical timeline of roles with highlights and locations
- other
  - `index.ts` — public API of the experience feature (exports Experience)

### features/home — `src/features/home/`
Responsibility: home-page feature: the Hero section (with its availability panel, photo slot and the tabbed reference architectures), exported through its index
Depends on: components, content

- components
  - `components/architecture-panel.tsx` — one tab's content: the lane diagram, its caption and a link to the project section that runs it
  - `components/architecture-tabs.tsx` — client tab switcher (WAI-ARIA tabs, arrow, Home and End keys); the only client component in the reference architectures
  - `components/availability-panel.tsx` — hero call-out with the live status dot, work mode, region and engagement chips
  - `components/hero-diagram.tsx` — animated lane diagram for one architecture: boxes joined by flowing dashed connectors, with loop-backs and cross-lane links
  - `components/hero.tsx` — hero section: name, headline, summary and the contact link
  - `components/photo-slot.tsx` — portrait slot: the image when `profile.photo` is set, otherwise a marked placeholder frame
  - `components/work-with-me.tsx` — home "Work with me" band linking to the services hub and the quote form
- other
  - `index.ts` — public API of the home feature (exports Hero)

### features/projects — `src/features/projects/`
Responsibility: Projects section: card grid with tags, role, metrics and product links
Depends on: components, content

- components
  - `components/projects.tsx` — Projects section: project cards with tags, metrics and product links
- other
  - `index.ts` — public API of the projects feature (exports Projects)

### features/quote — `src/features/quote/`
Responsibility: the request-a-quote form: service picker, budget and timeline, posted to `/api/quote`
Depends on: components, lib, content

- components
  - `components/quote-form.tsx` — client form that posts to `/api/quote`; preselects a `?service=` slug only when it is a known option
- other
  - `index.ts` — public API of the quote feature (exports QuoteForm)

### features/services — `src/features/services/`
Responsibility: the Services section: the /services hub, one page per service, tier price labels and the section order of each service page
Depends on: content, components, lib

- services
  - `components/author-note.tsx` — who writes and delivers the service, with links to the about and projects sections
  - `components/category-group.tsx` — one category on the hub: heading, blurb, optional audience note and a grid of service cards
  - `components/category-motif.tsx` — decorative line drawing for a category heading, one per category id
  - `components/glossary.tsx` — the service's jargon terms as a definition list; renders nothing when there are none
  - `components/goal-picker.tsx` — "What do you need?" goals on the hub, each linking to the services that meet it (plain links, no JS)
  - `components/how-it-works.tsx` — the ordered "How it works" steps as a flow; static class names per step count
  - `components/hub-hero-art.tsx` — hub hero illustration placing each category on a ring
  - `components/outcomes-grid.tsx` — the service's outcomes as icon cards with plain-language results
  - `components/page-intro.tsx` — top of a services page: mono eyebrow, the page's single h1 and an optional lead slot
  - `components/plain-english.tsx` — the "In plain English" box with the service icon as a watermark
  - `components/proof-strip.tsx` — track-record figures taken from the profile stats, as a definition list
  - `components/quote-cta.tsx` — closing call to action: request a quote (service preselected when given) or book a call
  - `components/related-work.tsx` — links to related services and to the projects where the work was done
  - `components/service-card.tsx` — hub card linking to a service page; the whole card is the click target
  - `components/service-detail.tsx` — one service page: overview, tiers, deliverables, timeline, FAQ, related work and the quote CTA
  - `components/service-faq.tsx` — FAQ as native disclosures (`details`/`summary`) for keyboard and screen-reader support
  - `components/service-icon.tsx` — renders an allow-listed content icon by name, decorative beside its text
  - `components/services-hub.tsx` — the /services hub: every category with its services, Career & training set apart, quote CTAs
  - `components/timeline-strip.tsx` — the service's phases as a track of stages (vertical on small screens)
  - `icons.ts` — maps each allow-listed icon name to its lucide component (exhaustive by type)
  - `index.ts` — public API of the services feature (exports ServicesHub, ServiceDetail)
  - `price.ts` — tier price text in USD ("From $X", "$X - $Y", or "Quote on request") and the `/request-quote?service=` link
  - `sections.ts` — the sections each service page renders, in page order; a conditional section is shown only for services where it holds
  - `og/service-card-image.tsx` — the shared 1200x630 card layout used by the services Open Graph images

### features/skills — `src/features/skills/`
Responsibility: constellation map plus the accessible grouped list with star ratings
Depends on: content, lib, components

- components
  - `components/constellation-map.tsx` — SVG orbit map: glowing nodes sized and coloured by rating, category labels
  - `components/skills.tsx` — skills section: the map on wide screens and the grouped list with star ratings
- other
  - `icon-map.ts` — maps each skill-group icon key to its lucide icon
  - `index.ts` — public API of the skills feature (exports Skills)

### lib — `src/lib/`
Responsibility: pure helpers: theme preference logic, site URL and sections, constellation layout, date and name formatting, and the contact schema and mail builder shared with `api/`
Depends on: content · Tests: 4

- hooks
  - `use-active-section.ts` — hook returning the section in the middle band of the viewport, shared by the header nav and the section rail
- utils
  - `api/generated.ts` — typed API client and the contact and quote request and error types; there is no contract source any more, so edit it by hand when a request shape changes
  - `constellation.ts` — pure layout of the skills constellation: node, hub and link coordinates from the skill groups
  - `css-tokens.ts` — reads `--name: value;` custom properties from one stylesheet rule for build-time code (the Open Graph image) that cannot use CSS variables
  - `dates.ts` — formats YYYY-MM dates and experience periods for display
  - `initials.ts` — derives initials from a full name
  - `site.ts` — public site origin from `NEXT_PUBLIC_SITE_URL`, and the in-page section list
  - `theme.ts` — theme preference types, storage key, and the resolve and apply logic shared by the pre-paint script and the toggle
  - `contact/mail.ts` — builds the plain-text owner mail (Reply-To is the visitor) and strips CR/LF from header-bound fields
  - `contact/schema.ts` — Zod contact schema (name, email, subject, message, honeypot `website`) shared by the form and `api/contact.ts`
  - `mail-endpoint/handle.ts` — shared POST handler for both mail functions: method, content type, size cap, JSON, honeypot, validation, env check, SMTP send and status mapping
  - `mail-endpoint/mail.ts` — mail types and `stripLineBreaks`, which removes CR/LF so a value cannot inject headers
  - `quote/mail.ts` — builds the plain-text quote mail: subject with the service title, budget, timeline and message; Reply-To is the client
  - `quote/schema.ts` — Zod quote schema shared by the form and `api/quote.ts` (imports only `zod`); `createQuoteSchema` adds the service slug check
  - `seo/services.ts` — route paths plus the metadata and schema.org JSON-LD builders for the services pages (Service with Offer, BreadcrumbList, ItemList, FAQPage)
