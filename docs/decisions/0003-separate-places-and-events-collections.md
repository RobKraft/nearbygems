# ADR-0003: Separate `places` and `events` content collections, not one discriminated collection

**Status:** Accepted
**Date:** 2026-07-12

## Context

The site lists two kinds of things: places (restaurants, parks, attractions — generally open
year-round, can become permanently closed) and events (festivals, markets — open only on specific
date ranges, tracked via an `occurrences` list). Both need name/description/category/geo/link/tags.
Astro content collections need a schema decision: one `listings` collection with a
`type: 'place' | 'event'` discriminator field, or two separate collections.

## Decision

Two separate collections (`src/content/places/`, `src/content/events/`), each with its own Zod
schema in `src/content/config.ts`. Common fields (`name`, `description`, `category`, `city`,
`lat`/`lng`, `link`, `tags`, `verified`) are duplicated across both schemas rather than shared via
inheritance.

## Alternatives considered

- **One `listings` collection with a `type` discriminator**: fewer files/schemas, but every
  place-only field (`status`, `openedDate`, `closedDate`) and every event-only field
  (`occurrences`) would have to be optional on *every* entry regardless of type, which weakens the
  exact validation guarantee `REQUIREMENTS.md`'s AC6 wants (a bad entry should fail the build, not
  ship with silently-irrelevant optional fields).

## Consequences

- Stronger per-collection schema validation: a place entry literally cannot have an `occurrences`
  field, an event entry cannot have a `status`/`openedDate` field.
- The two ~10-field schemas must be kept in sync by hand for genuinely shared fields (e.g. adding
  a new tag-related field to both) — Astro content collections don't support schema composition
  cleanly enough to make inheritance worth it at this size. Revisit if the schemas grow
  significantly and the duplication becomes a real maintenance cost.
- Matches how the two are actually consumed differently: places feed the map + directory + the
  "opened in the last year"/"closed" filters; events feed the calendar + agenda list.
