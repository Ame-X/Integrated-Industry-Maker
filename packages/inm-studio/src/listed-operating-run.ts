export type ListedOperatingRunSummary = {
  name: string;
  engineVersion: string;
};

export type ListedOperatingRunRequest =
  | { state: "absent" }
  | { state: "unknown"; runId: string }
  | { state: "current"; runId: string; engineVersion: string }
  | {
    state: "historical";
    runId: string;
    engineVersion: string;
    currentEngineVersion: string;
    reasons: ["not-current-engine"];
  };

export type ListedOperatingRunProjectSurface = "keep-shell" | "project-unavailable";

export const PROJECT_UNAVAILABLE_LABEL = "PROJECT UNAVAILABLE";
export const UNKNOWN_COMPATIBLE_RUN_PREFIX = "Unknown compatible immutable run";

export function listedOperatingRunRequest(
  runId: string | null | undefined,
  listed: readonly ListedOperatingRunSummary[],
  currentEngineVersion: string,
): ListedOperatingRunRequest {
  if (!runId) return { state: "absent" };
  const run = listed.find((item) => item.name === runId);
  if (!run) return { state: "unknown", runId };
  if (run.engineVersion !== currentEngineVersion) {
    return {
      state: "historical",
      runId,
      engineVersion: run.engineVersion,
      currentEngineVersion,
      reasons: ["not-current-engine"],
    };
  }
  return { state: "current", runId, engineVersion: run.engineVersion };
}

export function listedOperatingRunProjectSurface(
  request: ListedOperatingRunRequest,
): ListedOperatingRunProjectSurface {
  return request.state === "unknown" ? "project-unavailable" : "keep-shell";
}

export function listedOperatingRunEvictsProject(request: ListedOperatingRunRequest): boolean {
  return listedOperatingRunProjectSurface(request) === "project-unavailable";
}

export function shouldOpenRequestedRunReplay(request: ListedOperatingRunRequest): boolean {
  return request.state === "current";
}

export function historicalOperatingRunMessage(request: Extract<ListedOperatingRunRequest, { state: "historical" }>): string {
  return `Operating Run '${request.runId}' remains listed evidence but is not current-engine (${request.engineVersion} recorded · ${request.currentEngineVersion} current).`;
}
