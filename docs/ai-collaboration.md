# Working with AI on this project

The human-readable explanation of how AI collaboration works here, and what to expect from it.
The actual machine-read rules live in the root Dev Kit's `C:\Data\DevAI\CLAUDE.md`
(clarify → propose options → generate → integrate → test → document) — this project doesn't yet
have its own project-specific `CLAUDE.md`; the Dev Kit's root instructions apply directly. Add a
project-specific `CLAUDE.md` here (pointing back at `docs/README.md`) once this project's
"current status" is worth tracking separately from the Dev Kit's generic workflow.

## What to expect from AI-authored work here

- **Commits are co-authored**, not anonymous — every commit made with AI assistance should carry
  a co-author trailer, so `git log` makes clear which commits had AI involvement.
- **Claims are backed by verification, not just plausible-looking code.** This project's own
  history already has an example: the initial `calendar.ts` implementation looked correct and
  passed a naive test, but a slightly stronger test caught a real UTC/local-timezone off-by-one
  bug before it shipped — see `testing-standards.md`. Expect this discipline (write the test,
  actually run it, actually look at the failure) rather than a plausible diff asserted to work.
- **Non-obvious decisions get an ADR**, not just an explanation that evaporates once the
  conversation is gone. Check `decisions/` before asking "why is this built this way."
- **Ambiguous or consequential choices get asked about, not guessed.** The naming discussion that
  led to `nearbygem.com`, and the admin-curated-vs-open-submissions content model, were both
  resolved by asking rather than picking a default silently — expect the same treatment for future
  ambiguous calls (e.g. when/how to add a second city).
- **Known gaps are stated plainly, not hidden.** `ARCHITECTURE.md`'s Risks section says outright
  that subdomain-based city routing doesn't work end-to-end yet in the current static build — that
  kind of honest "this looks done but isn't fully wired" note is expected, not something to leave
  implicit.

## What this means for you as a collaborator

- You can drive AI work yourself the same way — the same root `CLAUDE.md` and these practices docs
  apply regardless of who's typing.
- You can also just write code by hand. These standards aren't "AI's rules" — they're the
  project's rules.
- When you review a PR that had AI involvement, the PR template's "AI conversation" field is
  where the relevant reasoning/context should be linked or summarized, so you can review the
  *why*, not just the diff.
- If an AI session's proposed approach seems wrong, correct it the same way you'd correct a
  teammate — say what's wrong and why. That feedback is meant to stick for future sessions.
