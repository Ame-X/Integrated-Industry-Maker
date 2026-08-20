import React from "react";

export type ListedProjectIdentity = "none" | "loading" | "known" | "unknown";

export function listedProjectIdentity(
  selectedId: string | null | undefined,
  listed: ReadonlyArray<{ id: string }> | null,
): ListedProjectIdentity {
  if (!selectedId) return "none";
  if (!listed) return "loading";
  return listed.some((item) => item.id === selectedId) ? "known" : "unknown";
}

export function hostPathLeak(message: string): boolean {
  return /ENOENT|studio\.request-failed|Cannot read JSON\s+\//i.test(message);
}

export function UnknownInvestigationIdentity({ id }: { id: string }) {
  return <div className="investigation-empty large" data-testid="unknown-investigation">
    UNKNOWN INVESTIGATION
    <br />
    <code>{id}</code>
  </div>;
}

export function UnknownCandidateIdentity({ id }: { id: string }) {
  return <div className="experiment-empty large" data-testid="unknown-candidate">
    UNKNOWN CANDIDATE
    <br />
    <code>{id}</code>
  </div>;
}
