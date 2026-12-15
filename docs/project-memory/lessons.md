# Lessons

Lessons from past work: review findings that recurred, bugs and their root cause, things to always/never do here.
One entry per line: `- [tag][tag] what is true and why (date, work item)`. Tags: be, fe, db, api, ui, auth, security, perf, test, ci, or a domain word.
Keep entries durable (true next month), short, and specific. Remove ones that stop being true.
- [fe][ci] Tailwind 4.3 needs Node >= 20.19 (require(esm)); an old system Node on PATH breaks Turbopack's CSS evaluation, and the failure is cached in .next, so clear .next after fixing Node (2026-12-15, 20261215-app-scaffold)
- [test][e2e] Always close any Playwright browser you open to test or inspect something (browser_close) once done, so no stray browser sessions are left running. (2026-12-15)
