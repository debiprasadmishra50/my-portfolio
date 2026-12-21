# Codemap

<!-- codemap:generated -->
_Generated 2026-12-21 by `node .claude/skills/codemap-generator/scripts/codemap.mjs`. To find code, query — `node .claude/scripts/map.mjs <words>` (functions, classes, methods, routes, files; ~0.5k tokens) — rather than reading the detail files._
_Descriptions ending in "(auto)" are guesses: replace them with one real line (it is kept on the next run)._

## Apps

| App | Path | Stack | Files | Routes | Depends on | Detail |
|---|---|---|---|---|---|---|
| my-portfolio | `./` | Next.js | 107 |  | — | [codemap/my-portfolio.md](codemap/my-portfolio.md) |

## Modules

| App | Module | Path | Responsibility | Depends on | Routes |
|---|---|---|---|---|---|
| my-portfolio | api | `api/` | Vercel Functions outside the static export: `POST /api/contact` and `POST /api/quote` validate the forms and email the owner through Gmail SMTP | — |  |
| my-portfolio | app | `src/app/` | root layout (metadata, html shell), the home route, and the error, not-found and global-error boundaries | content, features/services, lib, components, features/about, features/contact | 4 |
| my-portfolio | components | `src/components/` | shared site chrome (availability bar, header, footer) and the UI primitives in `ui/` | content, lib |  |
| my-portfolio | content | `src/content/` | single source of all portfolio content; Zod schemas validate it at module load | — |  |
| my-portfolio | features/about | `src/features/about/` | About section: profile copy and headline metrics | content, components |  |
| my-portfolio | features/contact | `src/features/contact/` | Contact section: mailto call to action, social links and copy-email, plus the contact form that posts to `/api/contact` | lib, content, components |  |
| my-portfolio | features/experience | `src/features/experience/` | Experience section: vertical timeline of roles with highlights | content, components, lib |  |
| my-portfolio | features/home | `src/features/home/` | home-page feature: the Hero section (with its availability panel, photo slot and the tabbed reference architectures), exported through its index | content, components |  |
| my-portfolio | features/projects | `src/features/projects/` | Projects section: card grid with tags, role, metrics and product links | content, components |  |
| my-portfolio | features/quote | `src/features/quote/` | the request-a-quote form: service picker, budget and timeline, posted to `/api/quote` | content, components, lib |  |
| my-portfolio | features/services | `src/features/services/` | the Services section: the /services hub, one page per service, tier price labels and the section order of each service page | content, components, lib |  |
| my-portfolio | features/skills | `src/features/skills/` | constellation map plus the accessible grouped list with star ratings | content, lib, components |  |
| my-portfolio | lib | `src/lib/` | pure helpers: theme preference logic, site URL and sections, constellation layout, date and name formatting, and the contact schema and mail builder shared with `api/` | content |  |
