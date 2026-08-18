# Studio Design authority overflow and 1280 Factory header

- Status: `completed`
- Updated: `2026-08-18`
- Related design: [[docs/design/studio-debugger]]

## Outcome

At laptop widths the Design workbench keeps authority copy and locked-Benchmark labels inside their regions, and the Factory header keeps the project title, tabs, and identity chips from colliding.

## Context

Playtest 2026-08-18:

- Issue #17 · `/memory-fab/designs/back-end-die-handoff` · `self-20260818-authority-overlap.png`
- Issue #11 1280-only · Factory header · `pass2-11-header-nav-overlap-1280.png`

`IMMUTABLE RESULT AUTHORITY` / “Only hash-verified Design Runs may rank…” spills onto the adjacent empty-state copy. The LOCKED BENCHMARK column truncates mid-token around 1024px. Wheel over the modal edge does nothing because only inner panes scroll. At 1280px, OVERVIEW overlaps the project title and the right-side chips overflow.

## Scope

### In scope

- Design workbench overflow, wrapping, and one obvious scroll owner at ~1024–1280.
- Factory project header collision at 1280: title, tabs, and chips stay readable.

### Out of scope

- 390-wide nav / 3D / Analysis tab crush (remaining #11).
- Root `/` inner scroller / project card clip (remaining #11).
- Simulation authority or writing Design runs.
- Rewriting PRs #1, #6, #7, #13, #18, #19, #20.

## Acceptance

- [x] Authority sentence stays inside its region; Benchmark labels wrap or truncate with `title`.
- [x] One obvious scroll owner for the Design workbench; wheel over the modal edge moves that owner.
- [x] At 1280, title and tabs do not collide; chips stay in the header.
- [x] Studio unit tests plus `bun run check:fast`.
- [x] Live Studio on `127.0.0.1:4176` is not stopped.

## Work

- [x] Extract laptop layout policy and unit tests.
- [x] Contain Design authority copy, wrap Benchmark labels, and make the backdrop the laptop scroll owner.
- [x] Stack the 1280 Factory header so title, tabs, and chips do not collide.
- [x] Update [[docs/design/studio-debugger]] and this plan.

## Findings and decisions

- 2026-08-18 — Laptop 1280 is in-scope even if 390 remains deferred. Header chips stay visible on the stacked laptop header; they hide only with the existing 900px compact-tools rule.
- 2026-08-18 — Grid auto-placement put the chips on a third row until title/tools/nav were given explicit row/column tracks.
- 2026-08-18 — The Design overlay backdrop is the laptop scroll owner. Phone-narrow (700px) keeps the existing inner pane scrollers.

## Verification

- `bun test packages/inm-studio/src/studio-layout.test.ts` — pass
- `bun run check:fast` — pass
- Temporary Studio on `:4200` / Playwright 1280×800:
  - header title and OVERVIEW do not overlap; PROJECT LOCAL / BP / REFRESH stay inside the 118px header
  - Design contract stacks the run control; locked-Benchmark labels wrap; authority sentence stays above the empty-state label with zero box overlap
  - `.design-backdrop` overflow is `auto` and `data-scroll-owner="backdrop"`
- Live Studio on `127.0.0.1:4176` was not stopped

## Progress log

- 2026-08-18 — Plan created.
- 2026-08-18 — Implemented layout policy, Design overflow, 1280 header stack, docs, and verification.

## Completion

Shipped on `fix/studio-design-authority-overflow-1280-header`. Design authority copy and locked-Benchmark labels stay in-box at 1024–1280; the Factory header stacks title above tabs at laptop width. Remaining #11 390-wide and `/` list-scroll work is deferred.
