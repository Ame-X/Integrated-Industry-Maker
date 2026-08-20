export function investigationQuestionCountLabel(count: number | null | undefined): string {
  if (count == null) return "—";
  return `${count} ${count === 1 ? "question" : "questions"}`;
}

export function designProgramCountLabel(count: number): string {
  return `${count} ${count === 1 ? "program" : "programs"}`;
}
