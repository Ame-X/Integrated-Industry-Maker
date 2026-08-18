import { expect, test } from "bun:test";
import type { IndustrialInvestigationInspection } from "@inm/core";
import { investigationRepairRoute, investigationRepairStatement, investigationRepairTargets } from "./investigation-workbench";

test("REVIEW EVIDENCE lands on the first broken comparison, not the authoring form", () => {
  const comparisonRoute = "/memory-fab/runs?from=105-simulate&to=109-candidate-trial";
  const inspection = {
    handoff: {
      phase: "repair-evidence",
      nextAction: { studioRoute: "/memory-fab/investigations/source-lot-back-end-service#investigation-authoring" },
    },
    anchors: [
      {
        state: "current",
        message: "ok",
        navigation: { studioRoute: "/memory-fab/factory?run=114-simulate", argv: [] },
        anchor: { kind: "operating-run", id: "current-run", runId: "114-simulate" },
      },
      {
        state: "invalid",
        message: "Comparison identity no longer matches.",
        navigation: { studioRoute: comparisonRoute, argv: ["inm", "compare"] },
        anchor: {
          kind: "run-comparison",
          id: "parallel-burn-in-overflow-comparison",
          from: { runId: "105-simulate" },
          to: { runId: "109-candidate-trial" },
        },
      },
    ],
  } as unknown as IndustrialInvestigationInspection;

  expect(investigationRepairTargets(inspection).map((item) => item.anchor.id))
    .toEqual(["parallel-burn-in-overflow-comparison"]);
  expect(investigationRepairRoute(inspection)).toBe(comparisonRoute);
  expect(investigationRepairRoute(inspection)).not.toContain("#investigation-authoring");
  expect(investigationRepairStatement(inspection.anchors[1]!)).toContain("105-simulate → 109-candidate-trial");
  expect(investigationRepairStatement(inspection.anchors[1]!)).toContain("blank form");
});
