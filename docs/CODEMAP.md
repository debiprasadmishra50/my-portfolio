# Codemap

<!-- codemap:generated -->
_Generated 2026-12-15 by `node .claude/skills/codemap-generator/scripts/codemap.mjs`. To find code, query — `node .claude/scripts/map.mjs <words>` (functions, classes, methods, routes, files; ~0.5k tokens) — rather than reading the detail files._
_Descriptions ending in "(auto)" are guesses: replace them with one real line (it is kept on the next run)._

## Apps

| App | Path | Stack | Files | Routes | Depends on | Detail |
|---|---|---|---|---|---|---|
| my-portfolio | `./` | Next.js | 12 |  | — | below |

## Modules

| App | Module | Path | Responsibility | Depends on | Routes |
|---|---|---|---|---|---|
| my-portfolio | app | `src/app/` | root layout (metadata, html shell), the home route, and the error, not-found and global-error boundaries | content, features/home | 1 |
| my-portfolio | content | `src/content/` | single source of all portfolio content; Zod schemas validate it at module load | — |  |
| my-portfolio | features/home | `src/features/home/` | home-page feature; exposes the Hero section through its index | content |  |

# App: my-portfolio — `./` · Next.js

Source root: `src/` · 12 source files · 1 test files · 0 migrations · config: eslint.config.mjs, next.config.ts, playwright.config.ts, postcss.config.mjs

## Pages

| URL | File |
|---|---|
| `/` | `src/app/page.tsx` |

## Modules

### app — `src/app/`
Responsibility: root layout (metadata, html shell), the home route, and the error, not-found and global-error boundaries
Depends on: content, features/home

- routes
  - `error.tsx` — route-level error boundary with a retry action
  - `layout.tsx` — root layout: page metadata from the profile content and the html/body shell
  - `not-found.tsx` — 404 page with a link back to home
  - `page.tsx` — home page composing the home feature
- components
  - `global-error.tsx` — last-resort error boundary that renders its own html/body

### content — `src/content/`
Responsibility: single source of all portfolio content; Zod schemas validate it at module load
Depends on: —

- other
  - `experience.ts` — work experience entries: Zod schema, type and validated data
  - `index.ts` — public API of the home feature (exports Hero)
  - `profile.ts` — owner profile (name, headline, summary, contact): Zod schema, type and validated data
  - `projects.ts` — portfolio projects: Zod schema, type and validated data
  - `skills.ts` — skill groups: Zod schema, type and validated data

### features/home — `src/features/home/`
Responsibility: home-page feature; exposes the Hero section through its index
Depends on: content

- components
  - `components/hero.tsx` — hero section: name, headline, summary and the contact link
- other
  - `index.ts` — public API of the home feature (exports Hero)
