import { expect, test } from "bun:test";
import {
  compareSelectionState,
  comparisonMatchesSelection,
  extraCompareRunOptions,
  humanCompareRejection,
  isUnknownCompatibleRunError,
  requestedRunFromUnknownError,
} from "./run-identity-state";

test("unknown-run API copy is query identity, not project absence", () => {
  const error = "Unknown compatible immutable run 'made-up-run' in project 'memory-fab'";
  expect(isUnknownCompatibleRunError(error)).toBe(true);
  expect(requestedRunFromUnknownError(error)).toBe("made-up-run");
  expect(isUnknownCompatibleRunError("Unknown Studio project 'missing'")).toBe(false);
  expect(isUnknownCompatibleRunError("Workspace root is not an INM project")).toBe(false);
});

test("compare selection names FROM vs TO instead of silently enabling same-run", () => {
  const known = ["115-one-card", "116-four-die"];
  expect(compareSelectionState({ fromRunId: "115-one-card", toRunId: "116-four-die", knownRunIds: known })).toEqual({
    canCompare: true,
    block: null,
    reason: null,
  });
  expect(compareSelectionState({ fromRunId: "115-one-card", toRunId: "115-one-card", knownRunIds: known })).toEqual({
    canCompare: false,
    block: { kind: "same-run", runId: "115-one-card" },
    reason: "FROM and TO are the same run (115-one-card). Choose two different runs.",
  });
  expect(compareSelectionState({ fromRunId: "ghost-from", toRunId: "116-four-die", knownRunIds: known }).reason)
    .toBe("FROM is not a completed run in this project (ghost-from).");
  expect(compareSelectionState({ fromRunId: "115-one-card", toRunId: "ghost-to", knownRunIds: known }).reason)
    .toBe("TO is not a completed run in this project (ghost-to).");
  expect(compareSelectionState({ fromRunId: "ghost-from", toRunId: "ghost-to", knownRunIds: known }).reason)
    .toBe("FROM (ghost-from) and TO (ghost-to) are not completed runs in this project.");
  expect(compareSelectionState({ fromRunId: "ghost", toRunId: "ghost", knownRunIds: known }).reason)
    .toBe("FROM and TO are the same run (ghost). Choose two different runs.");
});

test("rejection copy rewrites engine dialect and keeps the failing side", () => {
  expect(humanCompareRejection({
    code: "run-comparison.same-run",
    message: "Compared immutable Run ids must be different.",
    fromRunId: "116-four-die",
    toRunId: "116-four-die",
  })).toBe("FROM and TO are the same run (116-four-die). Choose two different runs.");
  expect(humanCompareRejection({
    code: "run-comparison.unknown-run",
    message: "Unknown completed immutable Run 'ghost-from'.",
    fromRunId: "ghost-from",
    toRunId: "ghost-to",
    details: { side: "from", runId: "ghost-from", fromRunId: "ghost-from", toRunId: "ghost-to" },
  })).toBe("FROM is not a completed run in this project (ghost-from).");
  expect(humanCompareRejection({
    code: "run-comparison.unknown-run",
    message: "Unknown completed immutable Run 'ghost-to'.",
    fromRunId: "115-one-card",
    toRunId: "ghost-to",
    details: { side: "to", runId: "ghost-to" },
  })).toBe("TO is not a completed run in this project (ghost-to).");
});

test("displayed comparison is current only when it matches the selected pair", () => {
  expect(comparisonMatchesSelection(
    { fromId: "115-one-card", toId: "116-four-die" },
    "115-one-card",
    "116-four-die",
  )).toBe(true);
  expect(comparisonMatchesSelection(
    { fromId: "115-one-card", toId: "116-four-die" },
    "115-one-card",
    "115-one-card",
  )).toBe(false);
  expect(extraCompareRunOptions(["ghost-from", "116-four-die", "ghost-from"], ["115-one-card", "116-four-die"]))
    .toEqual(["ghost-from"]);
});
