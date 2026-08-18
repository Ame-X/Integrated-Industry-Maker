# Studio compare retain must show the waiting run pair

- Status: `completed`
- Updated: 2026-08-18
- Related design: [[docs/design/studio-debugger]], [[docs/design/industrial-investigations]]

## Outcome

A human who clicks **RETAIN IN INVESTIGATION** from an ordinary `/<project>/runs?from=…&to=…` compare can see that the exact run pair is waiting on the Investigation list and attach it to a question without guessing.

## Context

Ordinary compare retain lands on `/<project>/investigations?from=<id>&to=<id>`. The workbench already preserves that query when a listed question is clicked and then shows **EXACT RUN COMPARISON RETURNED**. Until that click, the list welcome was generic (“Resume a question without reconstructing its history.”) and the pair sat unused in the URL. That looked like the pair was kept when it was not.

The compare CTA includes an Investigation id only when the runs URL already has `?investigation=`. Ordinary compare is the default and therefore points at the list.

## Scope

### In scope

- Show the waiting `from`/`to` pair on the Investigation list after ordinary-compare retain.
- Ask which open question should record it, or make the waiting pair visible before a click.
- Preserve existing selected-Investigation return/prefill behavior.

### Out of scope

- Issue #9 compare authority / short-id rejection.
- Issue #35 `#investigation-authoring` scroll.
- Issue #36 unknown `?candidate=` review-return copy.
- Auto-appending or writing Investigation state from retain.
- Restarting or binding work to the live 4176 Studio.

## Acceptance

- [x] Ordinary-compare retain on `/<project>/investigations?from=…&to=…` shows the exact waiting pair before a listed question is selected.
- [x] The list does not look like the pair was already kept.
- [x] Selecting or creating an Investigation still preserves `from`/`to` and pre-fills an explicit observation capture.
- [x] Tests prove the list waiting context; `bun run check:fast` passes.

## Work

- [x] Extract comparison-retain status and copy from the Investigation list/detail query.
- [x] Render waiting FROM/TO context on the list welcome and create surfaces.
- [x] Update Studio and Investigation design documents.
- [x] Add unit/source tests and register them in `check:fast`.
- [x] Final completion audit.

## Findings and decisions

- 2026-08-18 — The comparison banner already existed, but only inside the selected-Investigation detail tree. The list welcome ignored `from`/`to` until `selectedId` was set.
- 2026-08-18 — List retain is `awaiting-question` with **EXACT RUN COMPARISON WAITING**. Selecting a question still uses **EXACT RUN COMPARISON RETURNED** and pre-fills the observation capture. The pair is not written until an authored observation is appended.

## Verification

- `bun test packages/inm-studio/src/investigation-comparison-retain.test.tsx` — 8 pass.
- `bun run check:fast` — documentation, TypeScript, and the short unit suite passed (49 tests).
- Did not start a temp Studio or restart 4176.

## Progress log

- 2026-08-18 — Plan created from issue #38.
- 2026-08-18 — Implemented list waiting context, tests, and design-document updates.

## Completion

Shipped Studio list retain for ordinary compare: `/<project>/investigations?from=…&to=…` names the exact waiting pair and asks which open question should record it. Follow-up for `#investigation-authoring` scroll remains issue #35.
