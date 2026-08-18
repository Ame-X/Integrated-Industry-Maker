import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "bun:test";
import { CandidateChangeSetError, loadCandidateChangeSet } from "./candidate-change-set";
import { IndustrialInvestigationError, inspectIndustrialInvestigation } from "./investigation";

test("a missing Investigation id is not in this project and does not leak a host path", async () => {
  const projectDir = await mkdtemp(join(tmpdir(), "inm-missing-investigation-"));
  let caught: unknown;
  try {
    await inspectIndustrialInvestigation(projectDir, "does-not-exist-xyz");
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(IndustrialInvestigationError);
  expect(caught).toMatchObject({
    code: "investigation.missing",
    message: "Investigation 'does-not-exist-xyz' is not in this project",
  });
  const message = caught instanceof Error ? caught.message : String(caught);
  expect(message).not.toContain("ENOENT");
  expect(message).not.toContain(projectDir);
  expect(message).not.toContain("manifest.json");
});

test("a missing Candidate id is not in this project and does not leak a host path", async () => {
  const projectDir = await mkdtemp(join(tmpdir(), "inm-missing-candidate-"));
  let caught: unknown;
  try {
    await loadCandidateChangeSet(projectDir, "does-not-exist");
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(CandidateChangeSetError);
  expect(caught).toMatchObject({
    code: "candidate.missing",
    message: "Candidate 'does-not-exist' is not in this project",
  });
  const message = caught instanceof Error ? caught.message : String(caught);
  expect(message).not.toContain("ENOENT");
  expect(message).not.toContain(projectDir);
  expect(message).not.toContain("candidate.json");
});
