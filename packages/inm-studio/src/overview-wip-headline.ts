export type OverviewWipHeadlineInput = {
  averageWipEquivalentUnits: number;
  wipEquivalentUnit: string;
  averageRawWipInventory: number;
  averageTotalInventory: number;
};

export const OVERVIEW_WIP_HEADLINE_SEPARATOR = " · ";

export function overviewWipHeadlinePhrases(input: OverviewWipHeadlineInput): [string, string, string] {
  return [
    `${input.averageWipEquivalentUnits.toFixed(2)} average ${input.wipEquivalentUnit}`,
    `${input.averageRawWipInventory.toFixed(2)} raw WIP items`,
    `${input.averageTotalInventory.toFixed(2)} total raw items`,
  ];
}

export function formatOverviewWipHeadline(input: OverviewWipHeadlineInput): string {
  return overviewWipHeadlinePhrases(input).join(OVERVIEW_WIP_HEADLINE_SEPARATOR);
}
