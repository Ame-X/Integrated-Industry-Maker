import { expect, test } from "bun:test";
import { resolveAnalysisDiagnosticFocus } from "./analysis-diagnostic-focus";

const furnaceStarvation = { id: "fab-loss.input-starvation:device:furnace-1+connection:furnace-to-etch:abc1234567" };
const waferLogistics = { id: "analysis.input-logistics:resource:wafer:def8901234" };
const diagnostics = [furnaceStarvation, waferLogistics];

test("absent diagnostic ids leave Analysis unfocused", () => {
  expect(resolveAnalysisDiagnosticFocus(null, diagnostics)).toEqual({ kind: "none" });
  expect(resolveAnalysisDiagnosticFocus("   ", diagnostics)).toEqual({ kind: "none" });
});

test("exact diagnostic ids remain focused", () => {
  expect(resolveAnalysisDiagnosticFocus(furnaceStarvation.id, diagnostics)).toEqual({
    kind: "found",
    diagnostic: furnaceStarvation,
  });
});

test("truncated diagnostic ids are an incomplete miss, not a silent drop", () => {
  const requestedId = "fab-loss.input-starvation:device:furnace-1";
  expect(resolveAnalysisDiagnosticFocus(requestedId, diagnostics)).toEqual({
    kind: "incomplete",
    requestedId,
    completions: [furnaceStarvation],
  });
});

test("stale or unknown diagnostic ids are an explicit miss", () => {
  expect(resolveAnalysisDiagnosticFocus(
    "fab-loss.input-starvation:device:furnace-1+connection:furnace-to-etch:stalehash0",
    diagnostics,
  )).toEqual({
    kind: "unknown",
    requestedId: "fab-loss.input-starvation:device:furnace-1+connection:furnace-to-etch:stalehash0",
  });
  expect(resolveAnalysisDiagnosticFocus("made-up-diagnostic", diagnostics)).toEqual({
    kind: "unknown",
    requestedId: "made-up-diagnostic",
  });
});
