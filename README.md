# my-portfolio

Personal portfolio website: profile, experience, projects and skills. A static site (Next.js 16, App Router) with one Vercel Function for the contact form,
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
- Import content through `@/content`. Files: `profile.ts` (name, summary, about, stats, social links), `experience.ts`, `education.ts`, `projects.ts`, `skills.ts`, `architectures.ts`.
- **Reference architectures** (`architectures.ts`): one entry per hero tab (Distributed, Agentic AI, RAG, Web3). `lanes` hold node labels (2 to 6 per lane, up to 3 lanes), `edges` join nodes by `[lane, node]` index, and `projectSlug` names the project in `projects.ts` that the tab's caption links to.
- **Skill ratings** (`skills.ts`): `rating` is 1 to 5 in 0.5 steps (`1, 1.5, … 5`). Each value shows as stars and a level label from `ratingLevels`: 5 Expert, 4.5 Advanced, 4 Experienced, 3.5 Proficient, 3 Skillful, 2.5 Competent, 2 Beginner, 1.5 Familiar, 1 Novice. The rating also sets the node size and glow on the skills map.
- **Social links** (`profile.ts`, `social`): `personal` defaults to `true`. Set it to `false` for a page that is not you (for example a company page). Only `personal: true` links go into the Person JSON-LD `sameAs`.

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

Responses: `200 { ok: true }` on success; `400 { error: "invalid" }` for a bad body (no field detail); `405` for any non-POST method (with `Allow: POST`); `500 { error: "server_error" }` when the mail settings are missing; `502 { error: "send_failed" }` when SMTP fails. A filled honeypot field (`website`) gets a `200` and no mail. On any failure the form shows an error with a `mailto:` fallback link.

### Environment variables

Set these in the Vercel project for **both Preview and Production** (Settings → Environment Variables). Never prefix them with `NEXT_PUBLIC_`.

| Name | What it is |
|---|---|
| `GMAIL_USER` | The Gmail address that sends the mail (the SMTP login) |
| `GMAIL_APP_PASSWORD` | A Google App Password for that account (requires 2-Step Verification) |
| `CONTACT_TO` | The address that receives the messages |

A redeploy is needed after changing any of them. Real values never go in the repo; `.env.example` lists only the names.

### Local development and Vercel notes

- `bun run dev` does not serve `api/`. Locally the form shows its error state and the `mailto:` fallback. To test a real send, use a Vercel preview deployment of the branch (with the variables set for Preview).
- The project uses the Next.js framework preset with `output: 'export'`. A root `api/` folder deploys under that preset (verified on a preview), so no preset change is needed.
- `package.json` sets `"type": "module"` and the relative imports in `api/` use explicit `.js` extensions. Vercel's Node ESM loader needs both; keep them when editing `api/`.
- Rate limiting is a Vercel WAF custom rule, not code: path `/api/contact`, at most 5 requests per 600 seconds per IP. It is configured in the Vercel dashboard, so it is not visible in this repo.

## Analytics

The root layout renders Vercel Web Analytics (`<Analytics />` from `@vercel/analytics/next`). It reports only on Vercel deployments, where Web Analytics is enabled in the Vercel dashboard. In `bun run dev` it sends nothing.

## Troubleshooting

If the dev server shows a stale compile error, stop it and run `rm -rf .next`, then start it again.
