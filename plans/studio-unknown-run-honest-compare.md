# Studio unknown run identity and honest compare

- Status: `completed`
- Updated: `2026-08-18`
- Related design: [[docs/design/studio-debugger]]

## Outcome

An unknown `?run=` or compare-pair identity keeps the project shell and tabs. Runs compare never presents a previous EXACT EVIDENCE DELTA as current, and COMPARE / rejection copy name FROM vs TO in human language.

## Context

Playtest pass 2: `?run=made-up-run` replaced the entire project chrome with `PROJECT UNAVAILABLE`. Changing FROM/TO left the previous delta looking authoritative; COMPARE was silently unclickable; same-run / unknown-run copy leaked engine dialect and did not name the failing side.

Unknown experiment already stays inline. Unknown Device already falls back to Factory. Unknown run must meet that bar.

## Scope

### In scope

- Distinguish missing project from bad run identity.
- Keep `?run=` / `from` / `to` in the URL until the operator clears or replaces them.
- Honest compare selection, stale-delta presentation, and human rejection copy.

### Out of scope

- CLI `observe --run` fail-closed substitution (unchanged).
- First-paint chrome and glossary work owned by other open PRs.

## Acceptance

- [x] Unknown `?run=` keeps project shell + tabs, with inline unknown-run state and Back to project / Runs / clear-query actions.
- [x] FROM/TO changes hide or watermark a non-current delta; COMPARE has a visible disabled reason for same or unknown run.
- [x] Rejection copy names FROM vs TO in human language and does not rewrite the pair into same-run.
- [x] Studio unit tests plus `bun run check:fast`.

## Work

- [x] Extract run-identity helpers and tests.
- [x] Load project data when the requested run is unknown; keep the shell.
- [x] Honest compare selection and human Core/Studio copy.
- [x] Update [[docs/design/studio-debugger]] and this plan.

## Findings and decisions

- 2026-08-18 — Treat unknown run as query identity, not project absence. `/data?run=` returns the current compatible project plus `unknownRequestedRun` instead of 404ing the shell.

## Verification

- `bun test packages/inm-studio/src/run-identity-state.test.ts packages/inm-core/src/run-comparison.test.ts` — pass
- `bun run check:fast` — pass
- `GET /api/projects/memory-fab/data?run=made-up-run` on :4188 — 200, `unknownRequestedRun: made-up-run`
- Same-run and unknown-FROM/TO comparison APIs return human copy that names the side
- Live Studio on `127.0.0.1:4176` was not stopped

## Progress log

- 2026-08-18 — Plan created.
- 2026-08-18 — Implemented unknown-run shell and honest compare; verified helpers, check:fast, and API.

## Completion

Shipped on `fix/studio-unknown-run-honest-compare`. Unknown run identity stays in-project; compare selection no longer presents a stale pair as current authority.
