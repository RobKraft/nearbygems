# Review checklist

What a reviewer (human or AI) should actually check before approving a change — beyond "does it
look reasonable." Pairs with `definition-of-done.md` (what the author should have already done)
and the PR template (what they should have reported).

## Correctness

- [ ] Does the change do what the PR description says it does? Re-derive this from the diff —
      don't just trust the description.
- [ ] Are there tests that would actually fail if the change were reverted or broken? A test that
      passes both before and after a change proves nothing.
- [ ] For anything touching the map, calendar, or geolocation fallback: was this verified in a
      real browser (not just type-checked), and is that noted in the PR?

## Architecture and layering

- [ ] Does `src/lib/` stay free of Astro/DOM imports? That's what keeps it unit-testable — a PR
      that adds a browser-only API call into `src/lib/filters.ts` or `calendar.ts` breaks that.
- [ ] Does new date/filter/distance logic live in `src/lib/` as a pure, tested function, rather
      than being written inline inside a component's `<script>` block where it can't be
      unit-tested (see the real timezone bug this caught, in `testing-standards.md`)?
- [ ] If this is a genuinely new architectural decision, is there an ADR in `decisions/`? If not,
      ask for one before approving.

## Security

- [ ] Any new external call or new field accepting content — does `security-checklist.md`'s "Data
      sensitivity posture" still hold, or does this PR start collecting something that isn't
      public business/event information (in which case the checklist needs updating first)?
- [ ] Any new secret/credential (e.g. switching to a paid map API) — is it in a gitignored `.env`
      with a `.env.example` placeholder, never a real value in the diff?

## Tests

- [ ] Do new `src/lib/*.ts` functions have unit tests, including at least one edge case (not just
      the happy path)?
- [ ] Does a new content schema field have a corresponding seed/example entry so `astro build`
      actually exercises it?

## Docs

- [ ] `REQUIREMENTS.md`/`ARCHITECTURE.md` updated if this changes scope, the data model, or the
      subdomain-routing status.

## Scope

- [ ] Does the PR do one coherent thing? A bug fix bundled with an unrelated refactor makes both
      harder to review and harder to revert independently.
- [ ] Is there speculative/unused code — an abstraction, a config flag, a fallback path — added
      for a need that doesn't exist yet (e.g. multi-city routing infrastructure beyond what
      ADR-0001 already scoped)? Flag it; don't build for hypothetical future requirements.
