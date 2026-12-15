# my-portfolio

Personal portfolio website: profile, experience, projects and skills. A fully static site (Next.js 16, App Router),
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
| `bun run e2e` | Playwright; needs the dev server running on `localhost:3000` (or `BASE_URL`) |

## Editing

- Content (profile, experience, projects, skills): `src/content/`. Each file exports a Zod schema and validated data.
- Theme colours: the `@theme` tokens in `src/app/globals.css`.
- Pages and layout: `src/app/`. Sections: `src/features/<section>/`.

## Troubleshooting

If the dev server shows a stale compile error, stop it and run `rm -rf .next`, then start it again.
