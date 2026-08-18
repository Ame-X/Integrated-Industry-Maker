import { join, resolve } from "node:path";
import { expect, test } from "bun:test";
import { ENGINE_VERSION, listRuns } from "@inm/core";
import { projectIndexRunCount } from "./project-index";

const repository = resolve(import.meta.dir, "../../..");

test("launcher run count matches the completed inventory used by the RUNS badge", () => {
  const completed = [
    { manifest: { engineVersion: ENGINE_VERSION, selection: { blueprint: "main" } } },
    { manifest: { engineVersion: ENGINE_VERSION, selection: { blueprint: "main" } } },
    { manifest: { engineVersion: "inm-sim/0.80.0", selection: { blueprint: "main" } } },
    { manifest: { engineVersion: ENGINE_VERSION, selection: {} } },
  ];
  const currentEngineWithBlueprint = completed.filter((run) =>
    run.manifest.engineVersion === ENGINE_VERSION && run.manifest.selection.blueprint).length;

  expect(projectIndexRunCount(completed)).toBe(completed.length);
  expect(currentEngineWithBlueprint).toBe(2);
  expect(projectIndexRunCount(completed)).not.toBe(currentEngineWithBlueprint);
});

test("memory-fab launcher count equals listRuns and is not the current-engine subset", async () => {
  const completed = await listRuns(join(repository, "examples/memory-fab"));
  const currentEngineWithBlueprint = completed.filter((run) =>
    run.manifest.engineVersion === ENGINE_VERSION && run.manifest.selection.blueprint);

  expect(completed.length).toBeGreaterThan(currentEngineWithBlueprint.length);
  expect(currentEngineWithBlueprint.length).toBeGreaterThan(0);
  expect(projectIndexRunCount(completed)).toBe(completed.length);
});
