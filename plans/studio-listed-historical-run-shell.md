# Listed historical operating run must keep the project shell

- Status: `completed`
- Updated: 2026-08-19
- Related design: [[docs/design/studio-debugger]], [[docs/design/industrial-investigations]], [[docs/design/observation-led-design]]

## Outcome

Clicking OPEN EVIDENCE on listed historical operating Run `098-simulate` from Investigation `inspection-starvation-next-step` keeps the memory-fab project shell. Studio shows an honest historical / not-current-engine inline state. It never evicts the operator to full-page PROJECT UNAVAILABLE.

## Context

Issue [#57](https://github.com/Ame-X/Integrated-Industry-Maker/issues/57): the Investigation evidence card for `098-simulate` is a listed, clickable historical operating Run. OPEN EVIDENCE follows Core's `/memory-fab/factory?run=098-simulate` route. Studio then filters `/data` to current-engine compatible Runs only, treats the listed id as unknown, and replaces the whole project chrome with PROJECT UNAVAILABLE.

This is not issue #10. `#10` is a crafted `?run=made-up-run` query. This button is on a real listed artifact whose recorded engine is `inm-sim/0.90.0` while the current engine is `inm-sim/0.93.1`. Do not pile onto the unknown-run PR.

## Scope

### In scope

- Distinguish a listed historical operating Run from an unknown / crafted `?run=` query.
- Keep the project shell and tabs when OPEN EVIDENCE names `098-simulate`.
- Show an honest historical / not-current-engine Factory state instead of substituting current-engine replay under that id.
- Prove the listed historical id does not map to a project-unavailable eviction.

### Out of scope

- Crafted unknown `?run=` identity (#10 / PR #13).
- Replaying pre-contract / other-engine events as if they were current-engine evidence.
- Changing Investigation currentness, Core fail-closed hash checks, or regenerating immutable Runs.

## Acceptance

- [x] OPEN EVIDENCE on listed historical Run `098-simulate` keeps the memory-fab project shell.
- [x] The Factory surface shows that listed Run or an honest historical / not-current-engine state. It does not paint current-engine replay as `098-simulate`.
- [x] A listed historical run id does not map to PROJECT UNAVAILABLE. Unknown / crafted run ids remain a separate eviction path.
- [x] `bun run check:fast` passes with the new unit coverage in the short suite.

## Work

- [x] Classify listed operating-run requests as current, historical, or unknown.
- [x] Load current project data for listed historical Runs instead of throwing `Unknown compatible immutable run`.
- [x] Keep Studio chrome and render the honest historical Factory state.
- [x] Update Studio, Investigation, and observation design docs.
- [x] Final completion audit.

## Findings and decisions

- 2026-08-19 — `098-simulate` exists on disk and in the Investigation/Runs tables. Studio `/data` throws because it only searches current-engine Runs (`inm-sim/0.93.1`), so the listed historical id is mislabeled unknown.
- 2026-08-19 — Opening that Run as current-engine replay would silently change evidence. The honest path is: keep the project, name the listed historical identity, and do not substitute the current compatible Run under `?run=098-simulate`.

## Verification

- `bun test packages/inm-studio/src/listed-operating-run.test.ts` — listed `098-simulate` is historical / not-current-engine and does not map to PROJECT UNAVAILABLE.
- `bun test packages/inm-studio/src/server.test.ts -t "listed historical run 098-simulate"` — `/data?run=098-simulate` and `/bootstrap?run=098-simulate` return 200 with historical identity; crafted `made-up-run` remains 404.
- `bun run check:fast` — documentation, TypeScript, and the short suite including the new unit file passed.

## Progress log

- 2026-08-19 — Plan created from issue #57.
- 2026-08-19 — Implemented listed-run classification, Studio keep-shell path, and executable evidence.

## Completion

Studio now classifies listed operating-run requests before `/data` and bootstrap. `098-simulate` stays inside the memory-fab shell as honest historical / not-current-engine Factory state. Crafted unknown `?run=` remains a separate fail-closed path and was not absorbed from #10.
