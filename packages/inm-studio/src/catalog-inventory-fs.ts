import { readdir } from "node:fs/promises";
import { join } from "node:path";
import type { CatalogInventory } from "./catalog-inventory";

async function countDirectories(directory: string): Promise<number> {
  const entries = await readdir(directory, { withFileTypes: true });
  return entries.filter((entry) => !entry.name.startsWith(".") && entry.isDirectory()).length;
}

async function countSuffixedFiles(directory: string, suffix: string, missing: "throw" | "empty"): Promise<number> {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (missing === "empty") return 0;
    throw error;
  }
  return entries.filter((entry) => !entry.name.startsWith(".") && entry.isFile() && entry.name.endsWith(suffix)).length;
}

/** Project-directory catalog inventory used by `GET /api/projects`. */
export async function countCatalogInventory(projectDir: string): Promise<CatalogInventory> {
  const [resourceAssets, deviceAssets, processes, routes] = await Promise.all([
    countDirectories(join(projectDir, "assets", "resources")),
    countDirectories(join(projectDir, "assets", "devices")),
    countSuffixedFiles(join(projectDir, "processes"), ".process.json", "throw"),
    countSuffixedFiles(join(projectDir, "routes"), ".route.json", "empty"),
  ]);
  return { resourceAssets, deviceAssets, processes, routes };
}
