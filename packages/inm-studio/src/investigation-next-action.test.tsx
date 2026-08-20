import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import type {
  IndustrialInvestigationInspection,
  IndustrialInvestigationPhase,
  InvestigationCandidateCycle,
} from "@inm/core";
import {
  investigationCandidateCycleSurface,
  investigationNextActionCtas,
} from "./investigation-next-action";
import { CandidateCycleSession } from "./investigation-workbench";

const NEXT = {
  actionLabel: "OPEN DESIGN LOOP",
  studioRoute: "/memory-fab/designs/burn-in-changeover-convergence",
  title: "Investigate the leading loss with Burn-in Changeover Convergence",
  reason: "Setup and campaign control is ranked 5. Open the aligned Design Program brief.",
};

function inspection(input: {
  phase: IndustrialInvestigationPhase;
  cycle: InvestigationCandidateCycle;
}): IndustrialInvestigationInspection {
  return {
    handoff: {
      phase: input.phase,
      candidateCycle: input.cycle,
      nextAction: {
        id: "design-program:burn-in-changeover-convergence",
        tone: "attention",
        title: NEXT.title,
        reason: NEXT.reason,
        actionLabel: NEXT.actionLabel,
        effect: "read-only",
        requiresConfirmation: false,
        argv: ["inm", "design", "examples/memory-fab", "--program", "burn-in-changeover-convergence"],
        studioRoute: NEXT.studioRoute,
        target: { kind: "design-program", programId: "burn-in-changeover-convergence" },
      },
    },
    manifest: { id: "run-114-furnace-supply-phase-control" },
  } as IndustrialInvestigationInspection;
}

describe("Investigation next-action ownership", () => {
  test("the Design Session is the only next-action CTA", () => {
    const ctas = investigationNextActionCtas({
      phase: "resume-project",
      cycleState: "not-authored",
      nextAction: NEXT,
    });
    expect(ctas).toEqual([{
      owner: "design-session",
      label: "OPEN DESIGN LOOP →",
      href: NEXT.studioRoute,
    }]);
    expect(new Set(ctas.map((cta) => cta.href)).size).toBe(1);
  });

  test("a leftover Candidate Cycle is a cross-reference, not a second button", () => {
    expect(investigationCandidateCycleSurface("resume-project", "not-authored")).toBe("cross-reference");
    expect(investigationCandidateCycleSurface("review-candidate", "review-required")).toBe("cross-reference");
    expect(investigationCandidateCycleSurface("compare-candidate", "comparison-required")).toBe("cross-reference");
    expect(investigationCandidateCycleSurface("decide-candidate", "decision-required")).toBe("cross-reference");
    expect(investigationCandidateCycleSurface("form-hypothesis", "not-authored")).toBe("cross-reference");
    expect(investigationCandidateCycleSurface("observe-current-factory", "completed")).toBe("completed");
    expect(investigationCandidateCycleSurface("author-candidate", "not-authored")).toBe("author-form");
    expect(investigationCandidateCycleSurface("simulate-candidate", "trial-required")).toBe("trial-action");
  });

  test("Run 114 furnace Investigation Candidate Cycle does not reprint OPEN DESIGN LOOP", () => {
    const html = renderToStaticMarkup(<CandidateCycleSession
      projectId="memory-fab"
      inspection={inspection({
        phase: "resume-project",
        cycle: {
          hypothesisEntryId: "layer-one-output-phase-control",
          hypothesisEntryHash: "9b68489a3fc154421ff2a760d2dc65d86621b600c50e6acdc00f6f42e85e0b94",
          state: "not-authored",
          activeCandidateId: null,
          candidates: [],
        },
      })}
      onRefresh={async () => {}}
    />);
    expect(html).toContain("BLUEPRINT CANDIDATE CYCLE");
    expect(html).toContain("data-testid=\"candidate-cycle-cross-reference\"");
    expect(html).toContain("CURRENT NEXT ACTION · DESIGN SESSION");
    expect(html).toContain(NEXT.title);
    expect(html).not.toContain("OPEN DESIGN LOOP");
    expect(html).not.toContain(NEXT.studioRoute);
    expect(html).not.toContain(NEXT.reason);
    expect(html.match(/href="/g) ?? []).toEqual([]);
  });
});
