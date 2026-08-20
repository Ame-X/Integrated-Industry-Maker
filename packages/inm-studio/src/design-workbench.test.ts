import { describe, expect, test } from "bun:test";
import { designRunSelectionIssue, emptyDesignAuthorityCopy, excludedDesignRunInspectPath, excludedDesignRunReason, latestCompletedDesignCase } from "./design-workbench";

describe("Design workbench run selection", () => {
  test("isolates strict historical evidence rejection from effectful operation failures", () => {
    const runId = "a".repeat(64);
    const message = `Design run '${runId}' manifest structure is invalid`;

    expect(designRunSelectionIssue("design.invalid-run", message, runId)).toEqual({
      runId,
      code: "design.invalid-run",
      message,
    });
    expect(designRunSelectionIssue("design.frontier-exhausted", "No searchable frontier remains", runId)).toBeNull();
    expect(designRunSelectionIssue("studio.request-failed", "Connection failed", runId)).toBeNull();
  });

  test("names why an excluded Design Run cannot own current authority", () => {
    const runId = "b".repeat(64);
    const run = {
      id: runId,
      path: `/workspace/examples/memory-fab/design-runs/burn-in-changeover-convergence/${runId}`,
      program: "burn-in-changeover-convergence",
      code: "design.invalid-run",
      message: `Design run '${runId}' contains invalid Candidate evidence`,
    };
    expect(excludedDesignRunReason(run)).toContain("Invalid Candidate evidence");
    expect(excludedDesignRunReason(run)).not.toContain(runId);
    expect(excludedDesignRunInspectPath(run)).toBe(`design-runs/burn-in-changeover-convergence/${runId}`);
    expect(excludedDesignRunReason({
      ...run,
      message: `Design run '${runId}' result hash does not match its manifest`,
    })).toContain("Hash mismatch");
  });

  test("empty current authority names the expected next human step", () => {
    const copy = emptyDesignAuthorityCopy("burn-in-changeover-convergence", 10);
    expect(copy.title).toBe("NO DESIGN EVIDENCE YET");
    expect(copy.detail).toContain("Expected empty current authority");
    expect(copy.detail).toContain("NEW RUN · 1 CANDIDATE");
    expect(copy.detail).toContain("10 historical artifacts stay excluded");
  });

  test("recovers the latest completed case from a fast retained parallel operation", () => {
    const baseline = { program: "dram", phase: "case-completed", evaluation: { kind: "baseline" }, case: { id: "baseline" } };
    const candidate = {
      program: "dram",
      phase: "case-completed",
      evaluation: { kind: "candidate" },
      case: { id: "facility-interruption" },
      execution: { mode: "parallel", concurrency: 5 },
    };
    expect(latestCompletedDesignCase([
      baseline,
      candidate,
      { program: "dram", phase: "run-completed" },
    ] as any)).toBe(candidate as any);
  });
});
