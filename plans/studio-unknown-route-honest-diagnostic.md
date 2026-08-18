# Studio unknown route and honest diagnostic miss

- Status: `completed`
- Updated: `2026-08-18`
- Related design: [[docs/design/studio-debugger]]

## Outcome

An unknown project view/sub-route stays inside Studio as a styled card with a way back to the project or launcher. A truncated, incomplete, or stale Analysis diagnostic deep-link keeps Analysis chrome and names the miss instead of looking like an unfocused success.

## Context

Playtest 2026-08-18 on live `127.0.0.1:4176`:

- `#15` — `/memory-fab/nonexistent-tab` is a raw white `Not found` because the Studio document fallback only matches known view regexes.
- `#14` — Investigations `OPEN EVIDENCE` emits `/analysis/diagnostics/<id>`. Shortening the id (missing `+connection:` / hash tail) or using a stale hash opens the generic Analysis overlay with no banner.

Unknown experiment already stays inline. Invalid Design Run hashes already keep a strict notice. Unknown view and unresolved diagnostic must meet that bar.

## Scope

### In scope

- Serve Studio HTML for unknown project-qualified document paths.
- Keep an unrecognized view segment inside the project identity with a styled card.
- Resolve Analysis diagnostic deep-links honestly: found, incomplete prefix, or unknown.

### Out of scope

- Unknown `?run=` / compare-pair identity (owned by other open PRs).
- First-paint chrome and glossary work owned by other open PRs.
- Changing Core diagnostic id construction or Investigation evidence URLs.

## Acceptance

- [x] `/<project>/nonexistent-tab` returns Studio HTML, not a raw framework `Not found`.
- [x] The client keeps the project id and shows a styled unknown-view card with Back to project and Projects.
- [x] A truncated or unknown `/analysis/diagnostics/<id>` keeps Analysis chrome and shows an explicit unknown/incomplete diagnostic.
- [x] Studio unit tests plus `bun run check:fast`.

## Work

- [x] Parse unrecognized project sub-routes and share the document-path predicate with the server.
- [x] Render the styled unknown-view card and skip full project load for that identity.
- [x] Resolve diagnostic focus as found / incomplete / unknown and banner the miss.
- [x] Update [[docs/design/studio-debugger]] and this plan.

## Findings and decisions

- 2026-08-18 — Treat an unknown view segment as project-qualified document identity, not a missing app. `/api/*` and `/main.js` stay outside the HTML fallback.

## Verification

- `bun test packages/inm-studio/src/routes.test.ts packages/inm-studio/src/analysis-diagnostic-focus.test.ts` — pass
- `bun run check:fast` — pass
- Temporary Studio on `:4189` — `GET /ironworks/nonexistent-tab` is Studio HTML 200
- Headless Chrome on `:4189/ironworks/nonexistent-tab` renders `UNKNOWN VIEW` with Back to project / Projects
- Headless Chrome on truncated `/ironworks/analysis/diagnostics/capacity.power:region:forge-zone` keeps Analysis chrome and shows `INCOMPLETE`
- Headless Chrome on a stale memory-fab-shaped id shows `UNKNOWN` plus Open Analysis list
- Live Studio on `127.0.0.1:4176` was not stopped

## Progress log

- 2026-08-18 — Plan created.
- 2026-08-18 — Implemented unknown-view document fallback and honest diagnostic miss; verified helpers, check:fast, and rendered Studio pages.

## Completion

Shipped on `fix/studio-unknown-route-honest-diagnostic`. Unknown project views stay in Studio; unresolved Analysis diagnostic deep-links are an explicit miss.
