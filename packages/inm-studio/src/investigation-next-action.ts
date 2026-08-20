import type {
  IndustrialInvestigationPhase,
  InvestigationCandidateCycle,
} from "@inm/core";

export type InvestigationCandidateCycleSurface =
  | "author-form"
  | "trial-action"
  | "completed"
  | "cross-reference";

export function investigationCandidateCycleSurface(
  phase: IndustrialInvestigationPhase,
  cycleState: InvestigationCandidateCycle["state"],
): InvestigationCandidateCycleSurface {
  if (phase === "author-candidate") return "author-form";
  if (phase === "simulate-candidate") return "trial-action";
  if (cycleState === "completed") return "completed";
  return "cross-reference";
}

export function investigationNextActionCtas(input: {
  phase: IndustrialInvestigationPhase;
  cycleState: InvestigationCandidateCycle["state"] | null;
  nextAction: { actionLabel: string; studioRoute: string };
}): ReadonlyArray<{ owner: "design-session"; label: string; href: string }> {
  // Phase and leftover Candidate Cycle identity never add a second next-action href.
  void input.phase;
  void input.cycleState;
  return [{
    owner: "design-session",
    label: `${input.nextAction.actionLabel} →`,
    href: input.nextAction.studioRoute,
  }];
}
