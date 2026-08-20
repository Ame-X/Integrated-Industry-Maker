export type InvestigationCandidateReturnStatus =
  | "none"
  | "unknown"
  | "already-recorded"
  | "review-returned";

export interface InvestigationCandidateReturn {
  status: InvestigationCandidateReturnStatus;
  candidateId: string | null;
}

export function recordedReviewCandidateIds(
  anchors: ReadonlyArray<{ anchor: { kind: string; candidateId?: string } }>,
): string[] {
  return anchors.flatMap(({ anchor }) =>
    anchor.kind === "candidate-review" && typeof anchor.candidateId === "string"
      ? [anchor.candidateId]
      : []);
}

export function resolveInvestigationCandidateReturn(input: {
  candidateId: string | null | undefined;
  inspectionLoaded: boolean;
  recordedReviewCandidateIds: readonly string[];
  knownCandidateIds: readonly string[] | null;
}): InvestigationCandidateReturn {
  const candidateId = input.candidateId?.trim() || null;
  if (!candidateId) return { status: "none", candidateId: null };
  if (input.inspectionLoaded && input.recordedReviewCandidateIds.includes(candidateId)) {
    return { status: "already-recorded", candidateId };
  }
  if (!input.inspectionLoaded || input.knownCandidateIds === null) {
    return { status: "none", candidateId };
  }
  if (input.knownCandidateIds.includes(candidateId)) {
    return { status: "review-returned", candidateId };
  }
  return { status: "unknown", candidateId };
}

export function investigationCandidateReturnPrefill(
  candidateReturn: InvestigationCandidateReturn,
): { candidateId: string | null; anchorId: string } {
  if (candidateReturn.status !== "review-returned" || !candidateReturn.candidateId) {
    return { candidateId: null, anchorId: "" };
  }
  return {
    candidateId: candidateReturn.candidateId,
    anchorId: `${candidateReturn.candidateId}-review`,
  };
}
