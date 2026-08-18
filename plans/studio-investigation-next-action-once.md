# Studio Investigation next-action CTA once

- Status: `completed`
- Updated: `2026-08-18`
- Related design: [[docs/design/studio-debugger]], [[docs/design/industrial-investigations]]

## Outcome

An Investigation detail page shows one primary next-action CTA. The Blueprint Candidate Cycle may name that same move as a cross-reference; it must not render a second identical button.

## Context

Playtest 2026-08-18 self-pass · `/memory-fab/investigations/run-114-furnace-supply-phase-control` via overview **REVIEW EXACT DECISION →**.

Issue #16: the same next action (**Investigate the leading loss with Burn-in Changeover Convergence**) with the same body and the same **OPEN DESIGN LOOP →** href appears under both DESIGN SESSION · RESUME PROJECT and BLUEPRINT CANDIDATE CYCLE. It reads like two different moves. It is one link twice.

The Candidate Cycle fallback repeats `handoff.nextAction` whenever the phase is not author/simulate and the cycle is not completed. On a closed furnace Investigation the cycle is `not-authored`, so the project next action is drawn twice.

## Scope

### In scope

- One primary next-action CTA on the Design Session card.
- Candidate Cycle follow-on is a cross-reference, not a second identical button.
- Studio tests and the linked design documents.

### Out of scope

- Simulation authority or writing Design runs.
- Issues #17, #11, or #8.
- Changing Core handoff identity or CLI next-action envelopes.

## Acceptance

- [x] A human on `run-114-furnace-supply-phase-control` sees one primary next action.
- [x] If the Candidate Cycle mentions that move, it is a cross-reference without the same button/href.
- [x] Studio unit tests plus `bun run check:fast`.
- [x] Live Studio on `127.0.0.1:4176` is not stopped.

## Work

- [x] Extract the Candidate Cycle follow-on surface and unit tests.
- [x] Replace the duplicate Candidate Cycle button with a Design Session cross-reference.
- [x] Update [[docs/design/studio-debugger]], [[docs/design/industrial-investigations]], and this plan.

## Findings and decisions

- 2026-08-18 — The furnace Investigation's newest Blueprint hypothesis has no sourced Candidate (`not-authored`). Resume-project therefore inherits the project Workbench next action, and the cycle fallback reprints it.
- 2026-08-18 — Author-form, trial, and completed cycle surfaces stay owned by the Candidate Cycle. Every other leftover cycle is a dashed cross-reference that names the Design Session title without repeating the href.

## Verification

- `bun test packages/inm-studio/src/investigation-next-action.test.tsx` — pass
- `bun run check:fast` — pass
- Temporary Studio on `:4189` / `run-114-furnace-supply-phase-control`:
  - one `OPEN DESIGN LOOP →` href under DESIGN SESSION
  - Candidate Cycle is `NOT AUTHORED` with `CURRENT NEXT ACTION · DESIGN SESSION` and no second button
  - completed-cycle Investigation `run-114-release-admission-requalification` still shows the completed ledger, not a duplicate CTA
- Live Studio on `127.0.0.1:4176` was not stopped

## Progress log

- 2026-08-18 — Plan created.
- 2026-08-18 — Implemented one Design Session CTA plus Candidate Cycle cross-reference; verified helpers, check:fast, and rendered Studio.

## Completion

Shipped on `fix/studio-investigation-next-action-once`. The Investigation Design Session owns the one current next-action button; the Blueprint Candidate Cycle may only cross-reference it.
