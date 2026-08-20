# Studio first-paint loading and human glossary

- Status: `completed`
- Updated: `2026-08-18`
- Related design: [[docs/design/studio-debugger]], [[docs/design/design-programs]], [[docs/design/inventory-accounting]], [[docs/design/wip-release-control]], [[docs/design/setup-campaign-control]], [[docs/design/operator-workbench]]

## Outcome

Cold Studio deep-links paint chrome and a loading state instead of a blank document, the Factory device inspector never composites a world-loading banner over current tiles, and a first-time human can read the industrial terms and icon-only controls on Overview and Design.

## Context

Playtest issues [#4](https://github.com/Ame-X/Integrated-Industry-Maker/issues/4) and [#5](https://github.com/Ame-X/Integrated-Industry-Maker/issues/5): session/observe deep-links first-paint `about:blank` until refresh; device-panel “Loading world…” stacks on live metric tiles; IMMUTABLE RESULT AUTHORITY / Pareto / guardrail MAX / EQUIV / CONWIP / setup-campaign have no landing pad; ~9px grey secondary copy and unlabeled icon-only controls fail humans. Agent JSON and CLI vocabulary stay intact.

## Scope

### In scope

- First HTML paint and React route-loading for project/session/observe deep-links.
- Factory world-loading presentation versus an already-populated device inspector.
- Studio-only glossary tooltips, secondary-copy contrast/size floor, and visible names for icon-only Overview/Factory/Design chrome.

### Out of scope

- Rewriting PR #6 project chrome / empty-authority copy.
- Dumbing down Agent JSON or stripping industrial vocabulary from CLI.
- Merging or pushing Ame-X `main`.

## Acceptance

- [x] Cold load of `/<project>/designs/<program>` and other project routes paints Studio chrome plus a loading state, then the work item.
- [x] Device inspector tiles are never covered by a blocking “Loading world…” string.
- [x] Glossary tooltips exist for IMMUTABLE RESULT AUTHORITY, Pareto, guardrail MAX, EQUIV, CONWIP, and setup-campaign.
- [x] Meaning-bearing secondary Studio copy meets a readable size/contrast floor.
- [x] Icon-only Overview/Factory/Design controls have accessible names and a visible label or title.
- [x] Targeted Studio tests plus `bun run check:fast` pass.

## Work

- [x] Extract first-paint HTML and route/world-loading helpers with tests.
- [x] Paint chrome+loading before project data; move world loading out of the inspector stack.
- [x] Add glossary terms and apply them on Design, Overview, and Factory.
- [x] Raise secondary-copy floor and label icon-only controls.
- [x] Update [[docs/design/studio-debugger]] and verify.

## Findings and decisions

- 2026-08-18 — Empty `#root` plus `loading=false` before the first fetch lets Overview/Factory first-paint `PROJECT UNAVAILABLE`. Treat missing project data with no error as loading, and ship chrome in the HTML document.
- 2026-08-18 — “Loading world…” is a drei `Html` Suspense fallback inside the canvas; inspector tiles come from compiled/replay data and are already current. Keep world loading in the viewport stack below the inspector.

## Verification

- `bun test packages/inm-studio/src/studio-document.test.ts packages/inm-studio/src/studio-surface-state.test.ts packages/inm-studio/src/studio-glossary.test.tsx` — pass
- `bun run check:fast` — pass (docs, typecheck, short suite)
- Live Studio on `127.0.0.1:4176` was not restarted or killed.

## Progress log

- 2026-08-18 — Plan created from playtest issues #4 and #5.
- 2026-08-18 — Implemented first-paint HTML/React loading, viewport world-loading, glossary, contrast floor, and labeled chrome.

## Completion

Shipped Studio first-paint chrome, inspector-safe world loading, and a human glossary/contrast/label pass for issues #4 and #5. Follow-up browser QA against a source-current Studio remains a separate observer step; this change does not restart `127.0.0.1:4176`.
