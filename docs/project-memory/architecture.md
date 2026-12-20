# Architecture

Architecture decisions (ADR one-liners): boundaries, patterns, technology choices, integration rules, and the reason.
One entry per line: `- [tag][tag] what is true and why (date, work item)`. Tags: be, fe, db, api, ui, auth, security, perf, test, ci, or a domain word.
Keep entries durable (true next month), short, and specific. Remove ones that stop being true.
- Fully static site: Next.js output export, no backend, auth, Server Actions or Route Handlers; content lives in src/content/*.ts validated with Zod. (2026-12-14, 20261215-app-scaffold)
- [vercel][api][contact] Root api/ functions work with the static export setup (verified on a Vercel preview). They need the module type set to module in the manifest and explicit .js extensions on relative imports in api/. (2026-12-20, 20261221-0122-contact-form)
