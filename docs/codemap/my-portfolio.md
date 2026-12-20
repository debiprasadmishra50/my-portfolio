<!-- codemap:generated -->
# my-portfolio — `./` · Next.js

Source root: `src/` · 64 source files · 5 test files · 0 migrations · config: eslint.config.mjs, next.config.ts, playwright.config.ts, postcss.config.mjs

## Pages

| URL | File |
|---|---|
| `/` | `src/app/page.tsx` |

## Modules

### api — `api/`
Responsibility: Vercel Functions outside the static export: `POST /api/contact` validates the form and emails the owner through Gmail SMTP
Depends on: —

- other
  - `contact.ts` — POST-only Vercel Function: checks the JSON body, drops honeypot submissions with a 200, and sends one mail via nodemailer

### app — `src/app/`
Responsibility: root layout (metadata, html shell), the home route, and the error, not-found and global-error boundaries
Depends on: lib, components, content, features/about, features/contact, features/experience, features/home, features/projects, features/skills

- routes
  - `error.tsx` — route-level error boundary with a retry action
  - `layout.tsx` — root layout: page metadata from the profile content, the html/body shell and the Vercel Web Analytics component
  - `not-found.tsx` — 404 page with a link back to home
  - `page.tsx` — home page composing the home feature
- components
  - `global-error.tsx` — last-resort error boundary that renders its own html/body
  - `opengraph-image.tsx` — exports dynamic, alt, size, contentType +1 (auto)
- other
  - `robots.ts` — robots.txt for the static export
  - `sitemap.ts` — sitemap.xml listing the home page

### components — `src/components/`
Responsibility: shared site chrome (availability bar, header, footer) and the UI primitives in `ui/`
Depends on: lib, content

- components
  - `layout/availability-bar.tsx` — site-wide availability strip above the header: status, engagement types, work mode and the booking link
  - `layout/scroll-progress.tsx` — exports scrollFraction, ScrollProgress (auto)
  - `layout/section-rail.tsx` — exports SectionRail (auto)
  - `layout/site-footer.tsx` — site footer with the name and location
  - `layout/site-header.tsx` — sticky header: section nav with active-section highlight, theme switch and a mobile disclosure menu
  - `ui/*` — 13 files: back-to-top, badge, blueprint-grid, button-link, container, copy-email-button, engagement-badges, frame, reveal-controller, section, star-rating, status-dot, … (auto)

### content — `src/content/`
Responsibility: single source of all portfolio content; Zod schemas validate it at module load
Depends on: —

- other
  - `architectures.ts` — Zod schema and validated data for the hero's reference architectures: lanes, edges and the project each tab links to
  - `education.ts` — education entries: Zod schema, type and validated data
  - `experience.ts` — work experience entries: Zod schema, type and validated data
  - `index.ts` — public API of the home feature (exports Hero)
  - `profile.ts` — owner profile (name, headline, summary, contact): Zod schema, type and validated data
  - `projects.ts` — portfolio projects: Zod schema, type and validated data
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
- other
  - `index.ts` — public API of the home feature (exports Hero)

### features/projects — `src/features/projects/`
Responsibility: Projects section: card grid with tags, role, metrics and product links
Depends on: components, content

- components
  - `components/projects.tsx` — Projects section: project cards with tags, metrics and product links
- other
  - `index.ts` — public API of the projects feature (exports Projects)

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
Depends on: content

- hooks
  - `use-active-section.ts` — exports useActiveSection (auto)
- utils
  - `api/generated.ts` — generated typed API client and the contact request and error types; do not hand-edit
  - `constellation.ts` — pure layout of the skills constellation: node, hub and link coordinates from the skill groups
  - `css-tokens.ts` — Reads `--name: value;` custom properties from one rule block of a stylesheet, e.g. `.dark { … }`. (auto)
  - `dates.ts` — formats YYYY-MM dates and experience periods for display
  - `initials.ts` — derives initials from a full name
  - `site.ts` — public site origin from `NEXT_PUBLIC_SITE_URL`, and the in-page section list
  - `theme.ts` — theme preference types, storage key, and the resolve and apply logic shared by the pre-paint script and the toggle
  - `contact/mail.ts` — builds the plain-text owner mail (Reply-To is the visitor) and strips CR/LF from header-bound fields
  - `contact/schema.ts` — Zod contact schema (name, email, subject, message, honeypot `website`) shared by the form and `api/contact.ts`
