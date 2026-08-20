import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "bun:test";
import {
  formatOverviewWipHeadline,
  OVERVIEW_WIP_HEADLINE_SEPARATOR,
  overviewWipHeadlinePhrases,
} from "./overview-wip-headline";

const memoryFabHeadline = {
  averageWipEquivalentUnits: 49.19,
  wipEquivalentUnit: "dram-device-equivalent",
  averageRawWipInventory: 28.33,
  averageTotalInventory: 125.17,
};

const main = readFileSync(resolve(import.meta.dir, "main.tsx"), "utf8");
const styles = readFileSync(resolve(import.meta.dir, "styles.css"), "utf8");

test("overview WIP headline formatter inserts separators between the three metrics", () => {
  const phrases = overviewWipHeadlinePhrases(memoryFabHeadline);
  const headline = formatOverviewWipHeadline(memoryFabHeadline);
  expect(phrases).toEqual([
    "49.19 average dram-device-equivalent",
    "28.33 raw WIP items",
    "125.17 total raw items",
  ]);
  expect(OVERVIEW_WIP_HEADLINE_SEPARATOR).toMatch(/\s/);
  expect(headline).toBe(phrases.join(OVERVIEW_WIP_HEADLINE_SEPARATOR));
  expect(headline).toBe("49.19 average dram-device-equivalent · 28.33 raw WIP items · 125.17 total raw items");
  expect(headline).not.toContain("equivalent28.33");
  expect(headline).not.toContain("items125.17");
});

test("overview inventory footer uses the separated headline formatter", () => {
  expect(main).toContain("formatOverviewWipHeadline(snapshot.inventoryAccounting)");
  expect(main).not.toContain("</span><span>{snapshot.inventoryAccounting.averageRawWipInventory");
  expect(main).not.toContain("</span><span>{snapshot.inventoryAccounting.averageTotalInventory");
  expect(styles).toContain(".inventory-panel > footer");
});
