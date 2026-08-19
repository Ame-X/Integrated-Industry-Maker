import React from "react";

export type OverviewSelectionIds = {
  world: { id: string };
  productionPlan: { id: string };
  scenario: { id: string };
  objective: { id: string };
};

export type OverviewSelectionTokenRole = "world" | "productionPlan" | "scenario" | "objective";

export type OverviewSelectionToken = {
  role: OverviewSelectionTokenRole;
  label: string;
  id: string;
};

/** Compact Overview footer roles. Blueprint stays in the disclosure title. */
export const OVERVIEW_SELECTION_TOKEN_LABELS = {
  world: "WORLD",
  productionPlan: "PLAN",
  scenario: "SCENARIO",
  objective: "OBJECTIVE",
} as const satisfies Record<OverviewSelectionTokenRole, string>;

export function overviewSelectionTokens(selection: OverviewSelectionIds): OverviewSelectionToken[] {
  return [
    { role: "world", label: OVERVIEW_SELECTION_TOKEN_LABELS.world, id: selection.world.id },
    { role: "productionPlan", label: OVERVIEW_SELECTION_TOKEN_LABELS.productionPlan, id: selection.productionPlan.id },
    { role: "scenario", label: OVERVIEW_SELECTION_TOKEN_LABELS.scenario, id: selection.scenario.id },
    { role: "objective", label: OVERVIEW_SELECTION_TOKEN_LABELS.objective, id: selection.objective.id },
  ];
}

export function unlabeledOverviewSelectionPath(selection: OverviewSelectionIds): string {
  return `${selection.world.id} / ${selection.productionPlan.id} / ${selection.scenario.id} / ${selection.objective.id}`;
}

export function OverviewSelectionTokens({ selection }: { selection: OverviewSelectionIds }) {
  return (
    <ol className="selection-tokens" data-testid="effective-selection-tokens" aria-label="Labeled effective selection">
      {overviewSelectionTokens(selection).map((token) => (
        <li key={token.role} data-selection-role={token.role}>
          <small>{token.label}</small>
          <code>{token.id}</code>
        </li>
      ))}
    </ol>
  );
}
