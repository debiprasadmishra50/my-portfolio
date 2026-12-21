# Architecture

Fully static single-page portfolio: Next.js 16 App Router with `output: 'export'`, React 19, Tailwind v4, Zod-validated
content. No backend, auth, Server Actions or Route Handlers, except one Vercel Function for the contact form (below).
Output is `out/`.

## Page flow
`/` renders, in order: Header, Hero, About, Experience, Projects, Skills, Contact, Footer. All text comes from
`src/content/*.ts` (profile, experience, education, projects, skills), parsed by Zod at module load; invalid content fails the build.

## Layers
`src/app` (routes, layout, tokens, sitemap/robots) -> `src/features/<section>` (one folder per section, public `index.ts`)
-> `src/components/ui` + `src/components/layout` (primitives) -> `src/lib` (theme, constellation layout, site URL) and `src/content`.
Features do not import each other.

## Theme
Light / dark / system, default system. A constant inline script in `<head>` reads `localStorage["theme"]`, sets `class="dark"`
on `<html>` before first paint (plus `class="js"`, `color-scheme`), so there is no flash. Colours are semantic CSS variables
defined for both themes in `globals.css` and mapped to Tailwind via `@theme inline`; components never hard-code colours.
`ThemeToggle` (client) writes the preference and follows OS changes while on system.

## Skills constellation
`src/lib/constellation.ts` is a pure function (skill groups -> node/hub/link coordinates). `features/skills` renders it as a
server-side SVG (decorative, shown from `lg`), and always renders category cards with star ratings as the accessible,
mobile and no-JS representation.

## Client islands
Only: site header (menu + active section), theme toggle, copy-email button, reveal controller. Reveal is progressive:
content is visible unless the `js` class is present.

## Contact function
`api/contact.ts` is a Vercel Function (not a Next.js route, so the static export is unchanged). `POST /api/contact` takes
`{ name, email, subject, message, website? }`, validates with the Zod schema in `src/lib/contact/` (shared with the client
`ContactForm`), drops honeypot hits (`website` filled) with a silent 200, and sends one plain-text mail through Gmail SMTP
(nodemailer) with the visitor in `Reply-To`. Secrets are Vercel env vars `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `CONTACT_TO`.
Rate limiting is a Vercel WAF rule. `bun run dev` does not serve `api/`; on any failure the form shows a `mailto:` fallback.
Whether the root `api/` folder deploys beside `output: 'export'` (outcome A1, A2 preset Other, or B) is decided by a preview
test; see `.claude/work/20261221-0122-contact-form/design.md`.

## Services and quote
Services are data in `src/content/services.ts` (Zod, validated at load). Static routes: `/services` (hub by category),
`/services/[slug]` (`generateStaticParams`, `dynamicParams = false`), `/request-quote`. Metadata, JSON-LD (Service,
BreadcrumbList, FAQPage when FAQs exist; price only when a tier has one, USD) and sitemap entries come from pure helpers in
`src/lib/seo/`. `/request-quote?service=<slug>` is preselected client-side (`useSearchParams` in Suspense); the canonical has
no query string. The form uses the in-house `Combobox` (`src/components/ui`) and posts to `api/quote.ts`, a sibling of
`api/contact.ts`. Both call the shared `src/lib/mail-endpoint/handle.ts` (method, JSON, size cap, honeypot, validation, Gmail
send); everything reachable from `api/` uses relative `.js` imports. Same env vars; `service` is validated server-side against
the content slugs.

Plain-language layer (built; see the work item's design.md): each service also carries `seoTitle` (<= 60 chars), a jargon-free
`plain` line, an allow-listed `icon` name (mapped to lucide components in `src/features/services/icons.ts`, never in content),
`steps`, `outcomes`, `phases` and an optional `glossary`; the catalogue adds hub `goals`, `workProcess` and `hubFaqs`. Diagrams are
server-rendered ordered lists and token-coloured inline SVG (no images, no client JS). Each service and the hub get a
build-time Open Graph image (`opengraph-image.tsx`, `force-static`); JSON-LD adds a `ProfessionalService` linked to the `Person`
by `@id`, with `sameAs` from profile content.

## Blueprint look
Grid background utility, technical frames with corner ticks, mono annotations, glowing nodes. Motion is CSS-only,
transform/opacity only, and disabled under `prefers-reduced-motion`.

Details and decisions: `.claude/work/20261215-portfolio-site/design.md`.
