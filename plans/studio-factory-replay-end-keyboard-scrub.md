# Studio Factory replay end state and keyboard scrub

- Status: `completed`
- Updated: `2026-08-18`
- Related design: [[docs/design/studio-debugger]]

## Outcome

At the end of a Factory replay, Play is no longer a silent no-op. The timeline has a human-scale step, and Space / J / K / L (plus arrow keys) scrub or toggle playback.

## Context

Playtest 2026-08-18 pass 2 on live `127.0.0.1:4176` · `examples/memory-fab`:

- Issue #8 — replay reaches 240.0s, the control flips back to Play, and clicking Play does nothing. Humans must discover RESET. On narrow viewports RESET is hidden, so Play is the only labeled control.
- The range input has no `step`, so focused arrow keys move 1 ms on a 240 s track. Space / J / K / L do nothing.

Playback remains a presentation of an immutable run. It must not write Design runs or change simulation authority.

## Scope

### In scope

- Honest Play / Pause / Replay labeling and Play-from-end restart.
- Timeline range step of 0.1 s and J / L 1 s keyboard scrub.
- Space / K play-pause-or-replay, documented in Studio.

### Out of scope

- Simulation, Design, or run-writing authority.
- Changing RESET itself; it may stay beside Replay.
- Issues owned by other open Studio PRs.

## Acceptance

- [x] At end-of-track, Play is labeled Replay (or equivalently disabled with explicit copy) and restarts from 0 instead of no-op.
- [x] Timeline range steps 0.1 s; J / L step 1 s; Space / K toggle or replay from the end.
- [x] Studio unit tests plus `bun run check:fast`.
- [x] Live Studio on `127.0.0.1:4176` is not stopped.

## Work

- [x] Extract replay-control helpers and unit tests.
- [x] Wire Play / Replay, range step, and Factory keyboard bindings.
- [x] Update [[docs/design/studio-debugger]] and this plan.

## Findings and decisions

- 2026-08-18 — Replay from end restarts playback at tick 0. RESET still jumps to 0 without playing. Range step is 100 ticks (0.1 s); J / L use 1000 ticks (1 s).
- 2026-08-18 — Narrow viewports hide RESET; Replay stays visible so end-of-track restart does not depend on discovering RESET.
- 2026-08-18 — Keyboard handlers read playhead/playing through refs so J / K / L stay exact while the animation frame advances the tick.

## Verification

- `bun test packages/inm-studio/src/factory-replay-controls.test.ts` — pass
- `bun run check:fast` — pass
- Temporary Studio on `:4188` / memory-fab 240.0s track:
  - scrub to end → `REPLAY` + `AT END`
  - Replay click → play from start
  - K pauses; J/L step 1 s; ArrowRight steps 0.1 s
  - Space at end restarts playback
- Overview and Runs still render; mobile hides RESET and keeps Replay
- Live Studio on `127.0.0.1:4176` was not stopped

## Progress log

- 2026-08-18 — Plan created.
- 2026-08-18 — Implemented Replay-from-end, 0.1 s range step, and Space/J/K/L/arrow scrub; verified helpers, check:fast, and rendered Studio.

## Completion

Shipped on `fix/studio-replay-end-keyboard-scrub`. Factory replay Play at end-of-track is Replay-from-start, and the 240 s timeline has a human-scale keyboard step.
