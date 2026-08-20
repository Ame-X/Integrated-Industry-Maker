import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "bun:test";
import {
  historicalOperatingRunMessage,
  listedOperatingRunEvictsProject,
  listedOperatingRunProjectSurface,
  listedOperatingRunRequest,
  PROJECT_UNAVAILABLE_LABEL,
  shouldOpenRequestedRunReplay,
  UNKNOWN_COMPATIBLE_RUN_PREFIX,
} from "./listed-operating-run";

const repository = resolve(import.meta.dir, "../../..");
const historical098 = JSON.parse(
  readFileSync(joinMemoryFabRun("098-simulate"), "utf8"),
) as { engineVersion: string };
const current112 = JSON.parse(
  readFileSync(joinMemoryFabRun("112-simulate"), "utf8"),
) as { engineVersion: string };
const main = readFileSync(resolve(import.meta.dir, "main.tsx"), "utf8");
const server = readFileSync(resolve(import.meta.dir, "server.ts"), "utf8");

function joinMemoryFabRun(runId: string): string {
  return resolve(repository, "examples/memory-fab/runs", runId, "manifest.json");
}

const listed = [
  { name: "098-simulate", engineVersion: historical098.engineVersion },
  { name: "112-simulate", engineVersion: current112.engineVersion },
];
const currentEngineVersion = current112.engineVersion;

test("listed historical run 098-simulate does not map to a project-unavailable eviction", () => {
  expect(historical098.engineVersion).toBe("inm-sim/0.90.0");
  expect(historical098.engineVersion).not.toBe(currentEngineVersion);

  const request = listedOperatingRunRequest("098-simulate", listed, currentEngineVersion);
  expect(request).toEqual({
    state: "historical",
    runId: "098-simulate",
    engineVersion: "inm-sim/0.90.0",
    currentEngineVersion,
    reasons: ["not-current-engine"],
  });
  expect(listedOperatingRunProjectSurface(request)).toBe("keep-shell");
  expect(listedOperatingRunEvictsProject(request)).toBeFalse();
  expect(shouldOpenRequestedRunReplay(request)).toBeFalse();
  expect(request.state).toBe("historical");
  if (request.state !== "historical") return;
  expect(historicalOperatingRunMessage(request)).toContain("098-simulate");
  expect(historicalOperatingRunMessage(request)).toContain("not current-engine");
  expect(historicalOperatingRunMessage(request)).not.toContain(PROJECT_UNAVAILABLE_LABEL);
  expect(historicalOperatingRunMessage(request)).not.toContain(UNKNOWN_COMPATIBLE_RUN_PREFIX);
});

test("a current-engine listed run still opens as requested replay", () => {
  const request = listedOperatingRunRequest("112-simulate", listed, currentEngineVersion);
  expect(request).toEqual({
    state: "current",
    runId: "112-simulate",
    engineVersion: currentEngineVersion,
  });
  expect(listedOperatingRunProjectSurface(request)).toBe("keep-shell");
  expect(shouldOpenRequestedRunReplay(request)).toBeTrue();
});

test("a crafted unknown run id remains a separate project-unavailable path", () => {
  const request = listedOperatingRunRequest("made-up-run", listed, currentEngineVersion);
  expect(request).toEqual({ state: "unknown", runId: "made-up-run" });
  expect(listedOperatingRunProjectSurface(request)).toBe("project-unavailable");
  expect(listedOperatingRunEvictsProject(request)).toBeTrue();
  expect(shouldOpenRequestedRunReplay(request)).toBeFalse();
});

test("Studio keeps the project shell when OPEN EVIDENCE names a listed historical run", () => {
  expect(server).toContain("listedOperatingRunRequest(");
  expect(server).toContain("shouldOpenRequestedRunReplay(");
  expect(main).toContain("data.requestedRun.state === \"historical\"");
  expect(main).toContain("data-testid=\"historical-operating-run\"");
  expect(main).toContain("HISTORICAL OPERATING RUN");
  expect(main).not.toMatch(/requestedRun\.state === "historical"[\s\S]{0,200}PROJECT UNAVAILABLE/);
});
