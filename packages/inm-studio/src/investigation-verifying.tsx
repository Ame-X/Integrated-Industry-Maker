import React from "react";

export interface InvestigationVerifyingSummary {
  name: string;
  entryCount: number;
}

export function investigationVerifyingState(input: {
  selectedId: string;
  summary?: InvestigationVerifyingSummary | null;
}): { title: string; identity: string; progress: string } {
  const title = input.summary?.name.trim() || input.selectedId;
  const count = input.summary?.entryCount;
  const progress = typeof count === "number"
    ? `still checking ${count} ${count === 1 ? "entry" : "entries"}`
    : "still checking evidence chain";
  return { title, identity: input.selectedId, progress };
}

export function InvestigationVerifyingState({
  selectedId,
  summary,
}: {
  selectedId: string;
  summary?: InvestigationVerifyingSummary | null;
}) {
  const state = investigationVerifyingState({ selectedId, summary });
  return (
    <div
      className="investigation-welcome investigation-verifying"
      data-testid="investigation-verifying"
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="eyebrow">VERIFYING EVIDENCE CHAIN</span>
      <h2>{state.title}</h2>
      {state.title !== state.identity && (
        <code data-testid="investigation-verifying-id">{state.identity}</code>
      )}
      <p data-testid="investigation-verifying-progress">{state.progress}</p>
      <div className="loading-bar" aria-hidden="true"><i /></div>
    </div>
  );
}
