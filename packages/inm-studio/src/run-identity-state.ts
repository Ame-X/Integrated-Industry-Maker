export function isUnknownCompatibleRunError(error: string | null | undefined): boolean {
  if (!error) return false;
  return /unknown (?:compatible )?immutable run/i.test(error)
    || /unknown completed immutable run/i.test(error);
}

export function requestedRunFromUnknownError(error: string | null | undefined): string | null {
  if (!error) return null;
  const quoted = error.match(/unknown (?:compatible |completed )?immutable run '([^']+)'/i);
  return quoted?.[1] ?? null;
}

export type CompareBlockReason =
  | { kind: "missing-side"; side: "FROM" | "TO" }
  | { kind: "same-run"; runId: string }
  | { kind: "unknown-from"; runId: string }
  | { kind: "unknown-to"; runId: string }
  | { kind: "unknown-both"; fromRunId: string; toRunId: string };

export type CompareSelectionState = {
  canCompare: boolean;
  block: CompareBlockReason | null;
  reason: string | null;
};

export function compareSelectionState(input: {
  fromRunId: string;
  toRunId: string;
  knownRunIds: readonly string[];
}): CompareSelectionState {
  const fromRunId = input.fromRunId.trim();
  const toRunId = input.toRunId.trim();
  if (!fromRunId) return blocked({ kind: "missing-side", side: "FROM" });
  if (!toRunId) return blocked({ kind: "missing-side", side: "TO" });
  if (fromRunId === toRunId) return blocked({ kind: "same-run", runId: fromRunId });
  const known = new Set(input.knownRunIds);
  const fromKnown = known.has(fromRunId);
  const toKnown = known.has(toRunId);
  if (!fromKnown && !toKnown) return blocked({ kind: "unknown-both", fromRunId, toRunId });
  if (!fromKnown) return blocked({ kind: "unknown-from", runId: fromRunId });
  if (!toKnown) return blocked({ kind: "unknown-to", runId: toRunId });
  return { canCompare: true, block: null, reason: null };
}

export function compareBlockReasonText(block: CompareBlockReason): string {
  switch (block.kind) {
    case "missing-side":
      return `Choose a ${block.side} run.`;
    case "same-run":
      return `FROM and TO are the same run (${block.runId}). Choose two different runs.`;
    case "unknown-from":
      return `FROM is not a completed run in this project (${block.runId}).`;
    case "unknown-to":
      return `TO is not a completed run in this project (${block.runId}).`;
    case "unknown-both":
      return `FROM (${block.fromRunId}) and TO (${block.toRunId}) are not completed runs in this project.`;
  }
}

export function humanCompareRejection(input: {
  code?: string | null;
  message: string;
  fromRunId: string;
  toRunId: string;
  knownRunIds?: readonly string[];
  details?: Record<string, string>;
}): string {
  if (input.code === "run-comparison.same-run" || /must be different/i.test(input.message)) {
    return compareBlockReasonText({ kind: "same-run", runId: input.fromRunId || input.toRunId });
  }
  if (input.code === "run-comparison.unknown-run" || isUnknownCompatibleRunError(input.message)) {
    const side = input.details?.side;
    if (side === "to") return compareBlockReasonText({ kind: "unknown-to", runId: input.toRunId || input.details?.runId || input.details?.toRunId || "TO" });
    if (side === "both") {
      return compareBlockReasonText({
        kind: "unknown-both",
        fromRunId: input.fromRunId || input.details?.fromRunId || "FROM",
        toRunId: input.toRunId || input.details?.toRunId || "TO",
      });
    }
    const named = requestedRunFromUnknownError(input.message) ?? input.details?.runId;
    if (named && named === input.toRunId) return compareBlockReasonText({ kind: "unknown-to", runId: named });
    if (named) return compareBlockReasonText({ kind: "unknown-from", runId: named });
    return "FROM or TO is not a completed run in this project.";
  }
  const selection = compareSelectionState({
    fromRunId: input.fromRunId,
    toRunId: input.toRunId,
    knownRunIds: input.knownRunIds ?? [],
  });
  if (selection.reason) return selection.reason;
  return input.message.replace(/\bimmutable Run ids\b/g, "runs").replace(/\bimmutable Run\b/g, "run");
}

export function comparisonMatchesSelection(
  comparison: { fromId: string; toId: string } | null,
  fromRunId: string,
  toRunId: string,
): boolean {
  return Boolean(comparison && comparison.fromId === fromRunId && comparison.toId === toRunId);
}

export function extraCompareRunOptions(
  selectedIds: readonly (string | null | undefined)[],
  knownRunIds: readonly string[],
): string[] {
  const known = new Set(knownRunIds);
  const extras: string[] = [];
  for (const id of selectedIds) {
    const value = id?.trim();
    if (value && !known.has(value) && !extras.includes(value)) extras.push(value);
  }
  return extras;
}

function blocked(block: CompareBlockReason): CompareSelectionState {
  return { canCompare: false, block, reason: compareBlockReasonText(block) };
}
