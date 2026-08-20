import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  OverviewSelectionTokens,
  OVERVIEW_SELECTION_TOKEN_LABELS,
  overviewSelectionTokens,
  unlabeledOverviewSelectionPath,
} from "./overview-selection";

const memoryFabSelection = {
  world: { id: "cleanroom" },
  productionPlan: { id: "production-window" },
  scenario: { id: "production-window" },
  objective: { id: "dram-output" },
};

const main = readFileSync(resolve(import.meta.dir, "main.tsx"), "utf8");
const styles = readFileSync(resolve(import.meta.dir, "styles.css"), "utf8");

test("overview footer tokens label World, Plan, Scenario, and Objective", () => {
  const tokens = overviewSelectionTokens(memoryFabSelection);
  expect(tokens.map((token) => [token.role, token.label, token.id])).toEqual([
    ["world", "WORLD", "cleanroom"],
    ["productionPlan", "PLAN", "production-window"],
    ["scenario", "SCENARIO", "production-window"],
    ["objective", "OBJECTIVE", "dram-output"],
  ]);
  expect(OVERVIEW_SELECTION_TOKEN_LABELS.productionPlan).not.toBe(OVERVIEW_SELECTION_TOKEN_LABELS.scenario);
});

test("matching plan and scenario ids stay two labeled tokens, not one unlabeled path", () => {
  const tokens = overviewSelectionTokens(memoryFabSelection);
  expect(tokens[1]!.id).toBe(tokens[2]!.id);
  expect(tokens[1]!.label).toBe("PLAN");
  expect(tokens[2]!.label).toBe("SCENARIO");
  expect(unlabeledOverviewSelectionPath(memoryFabSelection)).toBe(
    "cleanroom / production-window / production-window / dram-output",
  );
});

test("overview footer markup names each token instead of a duplicated breadcrumb", () => {
  const html = renderToStaticMarkup(<OverviewSelectionTokens selection={memoryFabSelection} />);
  expect(html).toContain('data-testid="effective-selection-tokens"');
  expect(html).toContain("WORLD");
  expect(html).toContain("PLAN");
  expect(html).toContain("SCENARIO");
  expect(html).toContain("OBJECTIVE");
  expect(html).toContain('data-selection-role="world"');
  expect(html).toContain('data-selection-role="productionPlan"');
  expect(html).toContain('data-selection-role="scenario"');
  expect(html).toContain('data-selection-role="objective"');
  expect(html).toContain("cleanroom");
  expect(html).toContain("production-window");
  expect(html).toContain("dram-output");
  expect(html).not.toContain(unlabeledOverviewSelectionPath(memoryFabSelection));
  expect(html.match(/production-window/g)?.length).toBe(2);
});

test("overview summary renders labeled tokens and no longer concatenates an unlabeled path", () => {
  expect(main).toContain("<OverviewSelectionTokens selection={snapshot.selection} />");
  expect(main).not.toContain("${snapshot.selection.world.id} / ${snapshot.selection.productionPlan.id} / ${snapshot.selection.scenario.id} / ${snapshot.selection.objective.id}");
  expect(styles).toContain(".selection-tokens {");
  expect(styles).toContain("grid-template-columns: repeat(4, minmax(0, 1fr))");
});
