# my-portfolio

Personal portfolio website: profile, experience, projects and skills. A static site (Next.js 16, App Router) with two Vercel Functions, one for the contact form and one for the quote form,
themed blue / purple / white.

## Prerequisites

- Node 24 (see `.nvmrc`; `nvm install && nvm use`). Minimum `>=20.19`.
- Bun (package manager).

## Setup

```sh
bun install
bun run dev        # http://localhost:3000
```

## Commands

| Command | What it does |
|---|---|
| `bun run dev` | Dev server (Turbopack) |
| `bun run build` | Static export into `out/` |
| `bun run typecheck` | Typed routes + `tsc --noEmit` |
| `bun run lint` | ESLint (flat config) |
| `bun run test` | Vitest + Testing Library |
| `bun run e2e:install` | One-time: installs Playwright's Chromium into `node_modules/.playwright` (not your home folder) |
| `bun run e2e:report` | Opens the last Playwright HTML report |
| `bun run e2e` | Playwright; needs the dev server running on `localhost:3000` (or `BASE_URL`) |

## Running the e2e tests

1. `bun run e2e:install` (once; repeat if `node_modules` is deleted or reinstalled from scratch).
2. In another terminal, start the app with `bun run dev` and leave it running. The specs reuse that server (`localhost:3000`, or `BASE_URL`).
3. Run the journeys (the command recorded in the last green run):

   ```sh
   PLAYWRIGHT_BROWSERS_PATH=./node_modules/.playwright npx playwright test e2e/home.spec.ts e2e/theme.spec.ts
   ```

   `bun run e2e` runs every spec in `e2e/` with the same browser path. The HTML report goes to `playwright-report/`; open it with `bun run e2e:report`.

## Editing

### Content

- All text lives in `src/content/`, not in components. Each file exports a Zod schema and the validated data; the schemas run at module load, so an invalid value throws with the field name.
- Import content through `@/content`. Files: `profile.ts` (name, headline, summary, about, knowsAbout, stats, social links), `experience.ts`, `education.ts`, `projects.ts`, `skills.ts`, `architectures.ts`, `services.ts` (see Services below).
- **Reference architectures** (`architectures.ts`): one entry per hero tab (Distributed, Agentic AI, RAG, Web3). `lanes` hold node labels (2 to 6 per lane, up to 3 lanes), `edges` join nodes by `[lane, node]` index, and `projectSlug` names the project in `projects.ts` that the tab's caption links to.
- **Skill ratings** (`skills.ts`): `rating` is 1 to 5 in 0.5 steps (`1, 1.5, … 5`). Each value shows as stars and a level label from `ratingLevels`: 5 Expert, 4.5 Advanced, 4 Experienced, 3.5 Proficient, 3 Skillful, 2.5 Competent, 2 Beginner, 1.5 Familiar, 1 Novice. The rating also sets the node size and glow on the skills map.
- **Social links** (`profile.ts`, `social`): `personal` defaults to `true`. Set it to `false` for a page that is not you (for example a company page). Only `personal: true` links go into the Person JSON-LD `sameAs`.
- **Person JSON-LD** (home page): `jobTitle` is `headline` and `description` is `summary`. `knowsAbout` (`profile.ts`) is a non-empty list of topics; keep it to the subjects you want search engines to associate with you.

### Services

Services live in `src/content/services.ts`: a `categories` list (the six hub groups), a `services` list, and the hub's `goals`, `workProcess` and `hubFaqs`. Each service has a `slug`, a `category` id, a `title` (70 characters at most), a `seoTitle` (60 at most, for `<title>` and `og:title`), a `summary` (160 at most), an `icon`, a `plain` line (20 to 220 characters, for visitors with no technical background), `description`, `audience`, `deliverables`, `tiers`, `timeline`, `steps` (3 to 5), `outcomes` (2 to 4), `phases` (2 to 5), optional `glossary` (up to 6), optional `faqs`, `relatedServices` and `relatedProjects`, and optional `keywords` (extra search terms for the quote form's picker). The Zod schemas run at module load, so a wrong value fails with the field name.

- **Add a service:** append an object to `services` with a unique `slug`, `title` and `seoTitle`. `category` must be one of the category ids. `icon` must be a name from the `iconNames` allow-list in `services.ts`; each name maps to a lucide component in `src/features/services/icons.ts`, so a new icon needs both edits (the typecheck fails otherwise). Give it at least one `relatedServices` slug (another service, not itself) or `relatedProjects` slug (from `projects.ts`). A rebuild produces `/services/<slug>`, adds it to the sitemap and builds its OG image; no other file changes.
- **Remove a service:** delete its object. Remove any `relatedServices` or `goals` entry that names its slug too, or the build fails.
- **Edit a category:** change its `title`, `navLabel` (about 16 characters, for the section rail), `icon`, `plain` line or `blurb`. `audienceNote` is optional and shows under the group heading.
- **Hub goals and process:** `goals` (4 to 8) are the "What do you need?" entries: each has an `id`, `label`, `text`, an `icon` and 1 to 4 `services` slugs. The build fails if a goal names an unknown slug. `workProcess` (3 to 5 steps) and `hubFaqs` (3 to 8 entries) fill the hub's process and FAQ blocks.
- **Plain-English layer:** a service page's "In plain English" box, "How it works" list, outcomes (with their icons), timeline and glossary come from `plain`, `steps`, `outcomes`, `phases` and `glossary`. Write them as real text; no component changes are needed.
- **OG images:** the hub and each service get a build-time Open Graph image (`src/app/services/opengraph-image.tsx` and `src/app/services/[slug]/opengraph-image.tsx`, drawn by `src/features/services/og/`). `vercel.json` sets their `Content-Type`. Nothing to edit per service.
- **Prices:** launch data has no prices, so every tier shows "Quote on request" and no price goes into the JSON-LD. To price a tier, add `price` to it. Prices are USD whole dollars:

  ```ts
  { name: "Architecture review", summary: "...", price: { min: 1500, max: 3000, note: "fixed scope" } }
  ```

  `max` is optional: without it the tier shows "From $1500". `note` is optional text shown with the price. `max` must not be lower than `min`, and both are positive whole numbers. Other currencies are not supported yet.
- **FAQs:** each entry has `q` and `a`. A service with FAQs also gets a `FAQPage` JSON-LD block (the hub uses `hubFaqs`).
- **Structured data:** each service page emits `Service` (one `Offer` per tier, `priceCurrency: "USD"` only for tiers with a `price`), `BreadcrumbList` and `FAQPage`. A `ProfessionalService` (the practice, run by the `Person`) carries `sameAs` from the personal social links in `profile.ts`.
- The hub, the service pages, their metadata, the sitemap and the JSON-LD all come from this file (helpers in `src/lib/seo/services.ts`). Do not hard-code service text in components.

Routes: `/services` (hub), `/services/<slug>` (one static page per service) and `/request-quote` (the quote form). The quote form lives only on `/request-quote`; service pages link to it with `?service=<slug>`, which preselects that service on the client. Canonical and JSON-LD URLs use `NEXT_PUBLIC_SITE_URL` (see `src/lib/site.ts`).

### Availability and booking

- **Booking link** (`profile.booking` in `src/content/profile.ts`): `url` is the public Google Calendar appointment page (https only) and `label` is the button text. It feeds the availability bar, header, hero, contact section and footer, so change it in one place. An invalid URL fails at module load.
- **Availability** (`profile.availability`): `status` is the headline text (for example "Open to work"), `engagements` lists the types shown as chips, `workMode` and `region` are shown next to them. `engagements` must be a non-empty subset of the fixed `engagementTypes` list (`Full-time`, `Contract`, `Freelance`, `Part-time`); to add a type, extend that list first.
- The green "available" dot and status text use the `available` token (see Theme colours), so they stay green in both themes.

### Photo

1. Save the portrait in `public/` as WebP, sized about 800 x 1000 px (4:5, the frame the hero uses). The site uses `images.unoptimized`, so no resizing happens at runtime; export the file at this size, for example `public/my-image.webp`.
2. In `src/content/profile.ts`, set `photo: "/my-image.webp"` and make `photoAlt` describe the picture.

While `photo` is `null`, the hero shows a marked "Photo goes here" placeholder. No component changes are needed. A photo that is not 4:5 is cropped to the frame.

### CV

There is no CV link in the site yet. Put the file in `public/` (for example `public/cv.pdf`). Linking it needs a small code change in the contact feature, because the content has no CV field.

### Theme colours

- Colours come only from the tokens in `src/app/globals.css`. Components use semantic names (`bg-bg`, `bg-surface`, `text-ink`, `text-muted`, `border-line`, `text-brand`, `text-brand-2`); never write hex values in components.
- To change a colour, edit the semantic tokens: the `:root` block (light theme) and the `.dark` block (dark theme). Keep text at 4.5:1 contrast or better against its background in both.
- The `@theme` block at the top holds the raw blue and purple palette that the semantic tokens point to.
- `available` (and `available-soft`) is the green status token, with a light value in `:root` and a dark value in `.dark`. Use `text-available`, `bg-available-soft` or `bg-available` for "available" status only; keep blue and purple for brand accents.
- The theme preference (light, dark or system) is stored in `localStorage` under `theme`.
- Below 1024 px the theme switch moves into the mobile menu; the "Book a call" button stays in the header at every width.

### Pages and layout

- Routes and layout: `src/app/`. Sections: `src/features/<section>/`. Shared UI: `src/components/ui/`.

## Contact form

The Contact section posts to `POST /api/contact`, a Vercel Function (`api/contact.ts`) next to the static export. The site itself stays static. The function checks the JSON body with the Zod schema in `src/lib/contact/` (shared with the form), then sends one plain-text mail through Gmail SMTP (`smtp.gmail.com`, port 465, via nodemailer). The visitor's address goes in `Reply-To`, never in `From`.

## Quote form

The Request a quote form (`/request-quote`) posts to `POST /api/quote` (`api/quote.ts`). It collects name, email, a service (picked from a searchable list that offers only the services in `services.ts`), budget, timeline and message. The service title in the mail comes from the slug on the server, never from the visitor's text. The function sends one mail to `CONTACT_TO` with the service, budget, timeline and message, and `Reply-To` set to the client.

Both functions share one handler, `src/lib/mail-endpoint/handle.ts`, so the transport rules (method, content type, size cap, JSON, honeypot `website`, validation, env check, SMTP and status codes) are identical. `/api/quote` returns the same status codes and bodies as `/api/contact`, listed above. The quote schema is in `src/lib/quote/schema.ts` and the mail builder in `src/lib/quote/mail.ts`. The budget and timeline choices are the `budgetOptions` and `timelineOptions` lists in the schema.

The client in `src/lib/api/generated.ts` has no contract file behind it any more, so edit it by hand when a request shape changes.

Responses: `200 { ok: true }` on success; `400 { error: "invalid" }` for a bad body (no field detail); `405` for any non-POST method (with `Allow: POST`); `500 { error: "server_error" }` when the mail settings are missing; `502 { error: "send_failed" }` when SMTP fails. A filled honeypot field (`website`) gets a `200` and no mail. On any failure the form shows an error with a `mailto:` fallback link.

### Environment variables

Set these in the Vercel project for **both Preview and Production** (Settings → Environment Variables). Never prefix them with `NEXT_PUBLIC_`.

| Name | What it is |
|---|---|
| `GMAIL_USER` | The Gmail address that sends the mail (the SMTP login) |
| `GMAIL_APP_PASSWORD` | A Google App Password for that account (requires 2-Step Verification) |
| `CONTACT_TO` | The address that receives the messages |

Both `/api/contact` and `/api/quote` read these same three names; the quote form adds no new variables. A redeploy is needed after changing any of them. Real values never go in the repo; `.env.example` lists only the names.

### Local development and Vercel notes

- `bun run dev` does not serve `api/`. Locally the form shows its error state and the `mailto:` fallback. To test a real send, use a Vercel preview deployment of the branch (with the variables set for Preview).
- The project uses the Next.js framework preset with `output: 'export'`. A root `api/` folder deploys under that preset (verified on a preview), so no preset change is needed.
- `package.json` sets `"type": "module"` and the relative imports in `api/` use explicit `.js` extensions. Vercel's Node ESM loader needs both; keep them when editing `api/`. `api/quote.ts` also bundles `src/content/services.ts` and `src/lib/quote/schema.ts`, so those two files may import only `zod` and relative `.js` modules.
- Rate limiting is a Vercel firewall custom rule, not code: `POST /api/contact`, at most 5 requests per 600 seconds per IP. It is set in the Vercel dashboard, so it is not visible in this repo. The same rule is still needed for `POST /api/quote` (a dashboard step, not yet in place).

## Analytics

The root layout renders Vercel Web Analytics (`<Analytics />` from `@vercel/analytics/next`). It reports only on Vercel deployments, where Web Analytics is enabled in the Vercel dashboard. In `bun run dev` it sends nothing.

## After deploy (human)

Steps that need the live site or a dashboard, so the code cannot do them:

1. **Search Console:** add the site (the `NEXT_PUBLIC_SITE_URL` origin) and submit `/sitemap.xml`.
2. **`sameAs` links:** check each entry in `profile.social` (`src/content/profile.ts`). Only `personal: true` links appear in the `Person` and `ProfessionalService` JSON-LD, so set the flag on your own public profiles only.
3. **Vercel firewall:** add a custom rule for `POST /api/quote` matching the one for `/api/contact` (at most 5 requests per 600 seconds per IP). Until it exists, the quote endpoint has no rate limit.

## Troubleshooting

If the dev server shows a stale compile error, stop it and run `rm -rf .next`, then start it again.
