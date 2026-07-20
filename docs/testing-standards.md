# Testing standards

This project has no backend, no database, and no server-side third-party API calls in application
code — it's a static site build. Most of the generic "mock external APIs, isolate shared test
infrastructure" guidance this doc would otherwise carry doesn't apply, so it's been trimmed to
what's actually true here rather than kept as unused boilerplate.

## What's actually tested, and how

- **`src/lib/*.ts` is pure, unit-tested TypeScript** (`geo.ts`, `filters.ts`, `calendar.ts`) — no
  DOM, no network, no Astro runtime. Run with `npm test` (Vitest). Any new filtering/date/distance
  logic belongs here, as a pure function, specifically so it can be tested this way rather than
  only eyeballed in the browser.
- **Content schema validation happens at build time**, not in the test suite: `astro build`
  (`npm run build`) fails if a place/event Markdown file doesn't match its Zod schema in
  `src/content/config.ts`. This is the project's real defense against bad data shipping — treat a
  build failure from a content change the same as a failing test.
- **No mocked-external-API tests exist because there's nothing server-side to mock.** The two
  external touchpoints — OpenStreetMap tiles and the browser Geolocation API — are both called
  from client-side `<script>` islands (`MapView.astro`), not from code under `src/lib/`, and are
  exercised by hand in a browser (see "Live smoke tests" below), not by the automated suite.

## A real bug this project's tests already caught

`occurrencesForMonth` in `calendar.ts` originally compared an ISO date string ("2026-09-19",
parsed by JS as UTC midnight) against a locally-constructed calendar day using **local** date
getters — which silently shifts the date by one in any timezone behind UTC. A test asserting a
festival appeared on both of its listed days caught this before it shipped. The fix (use UTC
getters for the UTC-parsed dates) and the reasoning are in `src/lib/calendar.ts`. Lesson: any new
date-range logic should get a test that spans a real month boundary or timezone-sensitive case,
not just a same-day happy path.

## Live smoke tests

Before calling a UI change "done," actually load the page in a browser:

- `/map` — confirm markers render, filters (category/radius/search/opened-in-last-year/show-closed)
  narrow the marker set, and geolocation permission prompts/falls back to the city center sensibly.
- `/events` — confirm the month grid highlights the right days and the "Next"/"Prev" buttons work
  across a year boundary (December → January).
- `/directory` — confirm it lists everything and works with JavaScript disabled (this is its whole
  purpose — see NFR4 in `REQUIREMENTS.md`).

This is a real, deliberate check, not a substitute for the unit tests above — see
`definition-of-done.md`.

## If this project grows a backend later

If open submissions or aggregation (per REQUIREMENTS.md's "hybrid" content model) eventually add a
real backend/database/third-party API call, restore the general rules this doc used to carry:
inject external clients rather than hardcoding them, mock them in the automated suite, and treat
any real external integration as needing a live smoke test before being called done. Don't
pre-build that infrastructure now — it doesn't exist yet (see `coding-standards.md`'s note on not
adding speculative abstractions).
