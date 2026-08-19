/** Catalog inventory shared by the launcher card and the project CATALOG badge. */
export interface CatalogInventory {
  resourceAssets: number;
  deviceAssets: number;
  processes: number;
  routes: number;
}

/** Device packages + Resource packages + Process definitions + Product Routes. */
export function catalogInventoryCount(inventory: CatalogInventory): number {
  return inventory.resourceAssets + inventory.deviceAssets + inventory.processes + inventory.routes;
}

export function countedNoun(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function catalogFamilyCopy(inventory: {
  devices: number;
  resources: number;
  processes: number;
  routes: number;
}): string {
  return [
    "Self-contained",
    countedNoun(inventory.devices, "device"),
    countedNoun(inventory.resources, "resource"),
    countedNoun(inventory.processes, "process", "processes"),
    countedNoun(inventory.routes, "route"),
  ].join(" · ");
}
