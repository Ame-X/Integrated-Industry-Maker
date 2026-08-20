import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  InvestigationComparisonRetainBanner,
  investigationComparisonRetainCopy,
  investigationComparisonRetainPrefill,
  parseInvestigationComparisonQuery,
  recordedComparisonPairs,
  resolveInvestigationComparisonRetain,
} from "./investigation-comparison-retain";

const fromRunId = "116-candidate-trial-run-114-prioritized-four-die-tra";
const toRunId = "115-candidate-trial-run-114-one-card-release-window";
const pair = { fromRunId, toRunId };

test("ordinary compare retain query is a waiting FROM/TO pair", () => {
  expect(parseInvestigationComparisonQuery(
    `?from=${encodeURIComponent(fromRunId)}&to=${encodeURIComponent(toRunId)}`,
  )).toEqual(pair);
});

test("blank or one-sided from/to is not a retained comparison", () => {
  expect(parseInvestigationComparisonQuery("")).toBeNull();
  expect(parseInvestigationComparisonQuery("?from=116-simulate")).toBeNull();
  expect(parseInvestigationComparisonQuery("?to=115-simulate")).toBeNull();
  expect(parseInvestigationComparisonQuery("?from=%20&to=%20")).toBeNull();
});

test("recorded comparison pairs come only from run-comparison anchors", () => {
  expect(recordedComparisonPairs([
    { anchor: { kind: "operating-run" } },
    { anchor: { kind: "run-comparison", from: { runId: fromRunId }, to: { runId: toRunId } } },
    { anchor: { kind: "candidate-review" } },
  ])).toEqual([pair]);
});

test("list retain without a selected question is waiting, not kept", () => {
  const retain = resolveInvestigationComparisonRetain({
    fromRunId,
    toRunId,
    selectedInvestigationId: null,
    inspectionLoaded: false,
    recordedPairs: [],
  });
  expect(retain).toEqual({ status: "awaiting-question", pair });
  expect(investigationComparisonRetainPrefill(retain)).toBeNull();
  expect(investigationComparisonRetainCopy(retain)).toEqual({
    eyebrow: "EXACT RUN COMPARISON WAITING",
    pair: `${fromRunId} → ${toRunId}`,
    message: expect.stringContaining("not recorded yet"),
  });
});

test("selected Investigation shows returned context and observation prefill", () => {
  const retain = resolveInvestigationComparisonRetain({
    fromRunId,
    toRunId,
    selectedInvestigationId: "current-inspection-starvation-boundary",
    inspectionLoaded: true,
    recordedPairs: [],
  });
  expect(retain.status).toBe("returned");
  expect(investigationComparisonRetainPrefill(retain)).toEqual({
    fromRunId,
    toRunId,
    anchorId: `${fromRunId}-to-${toRunId}`,
  });
  expect(investigationComparisonRetainCopy(retain)?.eyebrow).toBe("EXACT RUN COMPARISON RETURNED");
});

test("already retained pair on a selected Investigation is not prefilled again", () => {
  const retain = resolveInvestigationComparisonRetain({
    fromRunId,
    toRunId,
    selectedInvestigationId: "inspection-starvation-next-step",
    inspectionLoaded: true,
    recordedPairs: [pair],
  });
  expect(retain.status).toBe("already-recorded");
  expect(investigationComparisonRetainPrefill(retain)).toBeNull();
  expect(investigationComparisonRetainCopy(retain)?.eyebrow).toBe("COMPARISON ALREADY RETAINED");
});

test("waiting list banner names the exact pair before a question is clicked", () => {
  const html = renderToStaticMarkup(<InvestigationComparisonRetainBanner retain={{
    status: "awaiting-question",
    pair,
  }} />);
  expect(html).toContain('data-testid="investigation-comparison-context"');
  expect(html).toContain('data-retain-status="awaiting-question"');
  expect(html).toContain("EXACT RUN COMPARISON WAITING");
  expect(html).toContain(`${fromRunId} → ${toRunId}`);
  expect(html).toContain("not recorded yet");
  expect(html).not.toContain("EXACT RUN COMPARISON RETURNED");
  expect(html).not.toContain("COMPARISON ALREADY RETAINED");
});

test("ordinary-compare retain shows waiting from/to context on the Investigation list", async () => {
  const source = await Bun.file(new URL("./investigation-workbench.tsx", import.meta.url)).text();
  expect(source).toContain("resolveInvestigationComparisonRetain");
  expect(source).toContain("InvestigationComparisonRetainBanner");
  expect(source).toContain("awaiting-question");
  expect(source).toContain("Choose which question records this comparison.");
  expect(source).not.toContain("{returnedComparison && <section className=\"investigation-return-context\" data-testid=\"investigation-comparison-context\">");
});
