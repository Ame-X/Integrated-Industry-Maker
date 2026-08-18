import React from "react";

export type InvestigationComparisonRetainStatus =
  | "none"
  | "awaiting-question"
  | "returned"
  | "already-recorded";

export interface InvestigationComparisonPair {
  fromRunId: string;
  toRunId: string;
}

export interface InvestigationComparisonRetain {
  status: InvestigationComparisonRetainStatus;
  pair: InvestigationComparisonPair | null;
}

export function parseInvestigationComparisonQuery(
  search: string | URLSearchParams,
): InvestigationComparisonPair | null {
  const params = typeof search === "string"
    ? new URLSearchParams(search.startsWith("?") ? search.slice(1) : search)
    : search;
  const fromRunId = params.get("from")?.trim() || null;
  const toRunId = params.get("to")?.trim() || null;
  if (!fromRunId || !toRunId) return null;
  return { fromRunId, toRunId };
}

export function recordedComparisonPairs(
  anchors: ReadonlyArray<{
    anchor: {
      kind: string;
      from?: { runId?: string };
      to?: { runId?: string };
    };
  }>,
): InvestigationComparisonPair[] {
  return anchors.flatMap(({ anchor }) => {
    const fromRunId = anchor.kind === "run-comparison" ? anchor.from?.runId?.trim() : "";
    const toRunId = anchor.kind === "run-comparison" ? anchor.to?.runId?.trim() : "";
    return fromRunId && toRunId ? [{ fromRunId, toRunId }] : [];
  });
}

export function resolveInvestigationComparisonRetain(input: {
  fromRunId?: string | null;
  toRunId?: string | null;
  selectedInvestigationId?: string | null;
  inspectionLoaded: boolean;
  recordedPairs: readonly InvestigationComparisonPair[];
}): InvestigationComparisonRetain {
  const fromRunId = input.fromRunId?.trim() || null;
  const toRunId = input.toRunId?.trim() || null;
  if (!fromRunId || !toRunId) return { status: "none", pair: null };
  const pair = { fromRunId, toRunId };
  if (!input.selectedInvestigationId) return { status: "awaiting-question", pair };
  if (
    input.inspectionLoaded
    && input.recordedPairs.some((item) => item.fromRunId === fromRunId && item.toRunId === toRunId)
  ) {
    return { status: "already-recorded", pair };
  }
  return { status: "returned", pair };
}

export function investigationComparisonRetainCopy(retain: InvestigationComparisonRetain): {
  eyebrow: string;
  pair: string;
  message: string;
} | null {
  if (retain.status === "none" || !retain.pair) return null;
  const pair = `${retain.pair.fromRunId} → ${retain.pair.toRunId}`;
  if (retain.status === "awaiting-question") {
    return {
      eyebrow: "EXACT RUN COMPARISON WAITING",
      pair,
      message:
        "This pair is not recorded yet. Select an open question or create a new Investigation to attach it. The comparison remains read-only until you append an authored observation.",
    };
  }
  if (retain.status === "already-recorded") {
    return {
      eyebrow: "COMPARISON ALREADY RETAINED",
      pair,
      message:
        "This exact Run pair already exists in the append-only Investigation chain. The ordinary reasoning form remains available without duplicate evidence prefill.",
    };
  }
  return {
    eyebrow: "EXACT RUN COMPARISON RETURNED",
    pair,
    message:
      "The comparison remains read-only until you append an authored observation. Core will derive and verify both Run identities, the deterministic comparison hash, and the TO operating context.",
  };
}

export function investigationComparisonRetainPrefill(
  retain: InvestigationComparisonRetain,
): { fromRunId: string; toRunId: string; anchorId: string } | null {
  if (retain.status !== "returned" || !retain.pair) return null;
  return {
    fromRunId: retain.pair.fromRunId,
    toRunId: retain.pair.toRunId,
    anchorId: `${retain.pair.fromRunId}-to-${retain.pair.toRunId}`,
  };
}

export function InvestigationComparisonRetainBanner({
  retain,
}: {
  retain: InvestigationComparisonRetain;
}) {
  const copy = investigationComparisonRetainCopy(retain);
  if (!copy) return null;
  return <section
    className="investigation-return-context"
    data-testid="investigation-comparison-context"
    data-retain-status={retain.status}
  >
    <div><span className="eyebrow">{copy.eyebrow}</span><strong>{copy.pair}</strong></div>
    <p>{copy.message}</p>
  </section>;
}
