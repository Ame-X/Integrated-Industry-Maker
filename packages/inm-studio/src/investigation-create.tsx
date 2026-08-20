import React, { useState } from "react";
import { KEBAB_ID_PATTERN } from "./kebab-id";

const EXAMPLE_IDS = [
  "new-industrial-question",
  "next-industrial-question",
  "fresh-industrial-question",
] as const;

export function investigationCreateExampleId(existingIds: readonly string[]): string {
  const taken = new Set(existingIds);
  const unused = EXAMPLE_IDS.find((id) => !taken.has(id));
  if (unused) return unused;
  let suffix = 2;
  while (taken.has(`new-industrial-question-${suffix}`)) suffix += 1;
  return `new-industrial-question-${suffix}`;
}

export function investigationCreateIdCollision(
  typedId: string,
  existingIds: readonly string[],
): string | null {
  const id = typedId.trim();
  if (!id || !existingIds.includes(id)) return null;
  return `Investigation '${id}' already exists`;
}

export function InvestigationCreateForm({
  error,
  loading,
  existingIds,
  draftId = "",
  onSubmit,
}: {
  error: string | null;
  loading: boolean;
  existingIds: readonly string[];
  draftId?: string;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  const exampleId = investigationCreateExampleId(existingIds);
  const [typedId, setTypedId] = useState(draftId);
  const collision = investigationCreateIdCollision(typedId, existingIds);

  return <form className="investigation-create" data-testid="investigation-create" onSubmit={onSubmit}>
    <div>
      <span className="eyebrow">FREEZE CURRENT EVIDENCE</span>
      <h2>Open an industrial question</h2>
      <p>The current compatible operating Run, leading diagnostic, and verified commissioned Design lineage become immutable anchors.</p>
    </div>
    <label className="wide investigation-id-field">ID<input
      name="id"
      required
      className="kebab-id"
      pattern={KEBAB_ID_PATTERN}
      title={exampleId}
      placeholder={exampleId}
      defaultValue={draftId}
      data-testid="investigation-create-id"
      aria-invalid={Boolean(collision || error)}
      onInput={(event) => setTypedId(event.currentTarget.value)}
    /></label>
    <label>NAME<input name="name" required placeholder="Next industrial question" /></label>
    <label className="wide">QUESTION<textarea name="question" required placeholder="Which physically distinct intervention should we test next?" /></label>
    {collision && <small className="investigation-field-warning" role="status" data-testid="investigation-create-collision">
      {collision}. Change the ID before creating.
    </small>}
    {error && <div className="investigation-error" role="alert" data-testid="investigation-create-error">
      <b>CREATE FAILED</b>
      <p>{error}</p>
    </div>}
    <button disabled={loading} type="submit">{loading ? "FREEZING…" : "CREATE FROM CURRENT EVIDENCE"}</button>
  </form>;
}
