import { join, resolve } from "node:path";
import { expect, test } from "bun:test";
import {
  catalogFamilyCopy,
  catalogInventoryCount,
  countedNoun,
} from "./catalog-inventory";
import { countCatalogInventory } from "./catalog-inventory-fs";

const repository = resolve(import.meta.dir, "../../..");

test("catalog inventory includes Product Routes so launcher and badge agree", () => {
  const memoryFabWithoutRoutes = { resourceAssets: 22, deviceAssets: 28, processes: 18, routes: 0 };
  const memoryFab = { ...memoryFabWithoutRoutes, routes: 1 };

  expect(catalogInventoryCount(memoryFabWithoutRoutes)).toBe(68);
  expect(catalogInventoryCount(memoryFab)).toBe(69);
  expect(catalogInventoryCount(memoryFab)).toBe(
    memoryFab.resourceAssets + memoryFab.deviceAssets + memoryFab.processes + memoryFab.routes,
  );
});

test("catalog copy pluralizes 1 route honestly", () => {
  expect(countedNoun(1, "route")).toBe("1 route");
  expect(countedNoun(0, "route")).toBe("0 routes");
  expect(countedNoun(2, "route")).toBe("2 routes");
  expect(catalogFamilyCopy({ devices: 28, resources: 22, processes: 18, routes: 1 })).toBe(
    "Self-contained · 28 devices · 22 resources · 18 processes · 1 route",
  );
  expect(catalogFamilyCopy({ devices: 1, resources: 1, processes: 1, routes: 0 })).toBe(
    "Self-contained · 1 device · 1 resource · 1 process · 0 routes",
  );
  expect(catalogFamilyCopy({ devices: 28, resources: 22, processes: 18, routes: 1 })).not.toContain("1 routes");
});

test("memory-fab disk inventory includes the one Product Route the badge counts", async () => {
  const inventory = await countCatalogInventory(join(repository, "examples/memory-fab"));
  expect(inventory.routes).toBe(1);
  expect(catalogInventoryCount(inventory)).toBe(
    inventory.resourceAssets + inventory.deviceAssets + inventory.processes + inventory.routes,
  );
  expect(catalogInventoryCount({ ...inventory, routes: 0 })).toBe(catalogInventoryCount(inventory) - 1);
});

test("ironworks has no Product Routes and still counts a complete catalog", async () => {
  const inventory = await countCatalogInventory(join(repository, "examples/ironworks"));
  expect(inventory.routes).toBe(0);
  expect(catalogInventoryCount(inventory)).toBe(
    inventory.resourceAssets + inventory.deviceAssets + inventory.processes,
  );
});

test("launcher card and CATALOG badge both use the shared catalog inventory", async () => {
  const source = await Bun.file(new URL("./main.tsx", import.meta.url)).text();
  const server = await Bun.file(new URL("./server.ts", import.meta.url)).text();

  expect(source).toContain("catalogInventoryCount");
  expect(source).toContain("catalogFamilyCopy");
  expect(source).not.toMatch(/deviceAssets \+ project\.resourceAssets \+ project\.processes\} catalog/);
  expect(source).not.toMatch(/\{data\.assets\.routes\.length\} routes/);
  expect(server).toContain("countCatalogInventory");
  expect(server).toContain("...inventory");
});
