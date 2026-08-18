import { expect, test } from "bun:test";
import { filterCatalogItems, selectCatalogAsset } from "./catalog-selection";

const processes = [
  { id: "batch-anneal-dielectric-stack", name: "Batch anneal capacitor dielectric stacks", description: "first catalog process", tags: ["thermal"] },
  { id: "etch-cell-layer-1", name: "Etch memory-cell layer 1", description: "re-entrant DRAM front-end", tags: ["etch"] },
];

const devices = [
  { id: "advanced-pattern-recovery-cell", name: "Advanced Pattern Recovery Cell", description: "first catalog device", tags: ["rework"] },
  { id: "thermal-batch-furnace", name: "Thermal batch furnace", description: "furnace", tags: ["thermal"] },
];

test("empty catalog filter does not select the unfiltered first row", () => {
  const items = filterCatalogItems(processes, "zzzz-no-such-process-xyz");
  expect(items).toEqual([]);
  expect(selectCatalogAsset(items, "etch-cell-layer-1")).toBeUndefined();
  expect(selectCatalogAsset(items, processes[0]!.id)).toBeUndefined();
  expect(selectCatalogAsset(items, "")).not.toEqual(processes[0]);
});

test("empty device filter does not keep the leftover first catalog device", () => {
  const items = filterCatalogItems(devices, "zzzz-no-device");
  expect(items).toHaveLength(0);
  expect(selectCatalogAsset(items, "advanced-pattern-recovery-cell")).toBeUndefined();
});

test("clearing an empty query restores the previous honest selection", () => {
  const selectedId = "etch-cell-layer-1";
  expect(selectCatalogAsset(filterCatalogItems(processes, "zzzz-no-such-process-xyz"), selectedId)).toBeUndefined();
  expect(selectCatalogAsset(filterCatalogItems(processes, ""), selectedId)).toEqual(processes[1]);
  expect(selectCatalogAsset(filterCatalogItems(processes, "   "), selectedId)?.id).toBe(selectedId);
});

test("a matching query still selects the visible row, including first-match fallback inside the filter", () => {
  expect(selectCatalogAsset(filterCatalogItems(processes, "etch-cell-layer-1"), "etch-cell-layer-1")?.id).toBe("etch-cell-layer-1");
  expect(selectCatalogAsset(filterCatalogItems(processes, "batch"), "etch-cell-layer-1")?.id).toBe("batch-anneal-dielectric-stack");
  expect(selectCatalogAsset(filterCatalogItems(processes, ""), "etch-cell-layer-1")?.id).toBe("etch-cell-layer-1");
});
