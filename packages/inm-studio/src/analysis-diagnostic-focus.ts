export type AnalysisDiagnosticFocus<T extends { id: string } = { id: string }> =
  | { kind: "none" }
  | { kind: "found"; diagnostic: T }
  | { kind: "incomplete"; requestedId: string; completions: T[] }
  | { kind: "unknown"; requestedId: string };

export function resolveAnalysisDiagnosticFocus<T extends { id: string }>(
  requestedId: string | null | undefined,
  diagnostics: readonly T[],
): AnalysisDiagnosticFocus<T> {
  const id = requestedId?.trim() ?? "";
  if (!id) return { kind: "none" };
  const found = diagnostics.find((diagnostic) => diagnostic.id === id);
  if (found) return { kind: "found", diagnostic: found };
  const completions = diagnostics.filter((diagnostic) => diagnostic.id.startsWith(id) && diagnostic.id.length > id.length);
  if (completions.length > 0) return { kind: "incomplete", requestedId: id, completions };
  return { kind: "unknown", requestedId: id };
}
