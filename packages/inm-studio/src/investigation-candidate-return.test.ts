import { expect, test } from "bun:test";
import {
  investigationCandidateReturnPrefill,
  recordedReviewCandidateIds,
  resolveInvestigationCandidateReturn,
} from "./investigation-candidate-return";

const recorded = ["run-112-dimensional-stability"];
const known = ["run-112-dimensional-stability", "run-114-one-card-release-window"];

test("recorded review candidate ids come only from candidate-review anchors", () => {
  expect(recordedReviewCandidateIds([
    { anchor: { kind: "operating-run" } },
    { anchor: { kind: "candidate-review", candidateId: "run-112-dimensional-stability" } },
    { anchor: { kind: "run-comparison" } },
  ])).toEqual(["run-112-dimensional-stability"]);
});

test("empty or blank ?candidate= is not a review return", () => {
  for (const candidateId of [null, undefined, "", "   "]) {
    expect(resolveInvestigationCandidateReturn({
      candidateId,
      inspectionLoaded: true,
      recordedReviewCandidateIds: recorded,
      knownCandidateIds: known,
    })).toEqual({ status: "none", candidateId: null });
  }
});

test("unknown ?candidate= does not claim a review returned", () => {
  const resolved = resolveInvestigationCandidateReturn({
    candidateId: "does-not-exist-xyz",
    inspectionLoaded: true,
    recordedReviewCandidateIds: recorded,
    knownCandidateIds: known,
  });
  expect(resolved).toEqual({ status: "unknown", candidateId: "does-not-exist-xyz" });
  expect(investigationCandidateReturnPrefill(resolved)).toEqual({ candidateId: null, anchorId: "" });
});

test("a known recorded Candidate keeps the already-recorded path", () => {
  const resolved = resolveInvestigationCandidateReturn({
    candidateId: "run-112-dimensional-stability",
    inspectionLoaded: true,
    recordedReviewCandidateIds: recorded,
    knownCandidateIds: known,
  });
  expect(resolved).toEqual({
    status: "already-recorded",
    candidateId: "run-112-dimensional-stability",
  });
  expect(investigationCandidateReturnPrefill(resolved)).toEqual({ candidateId: null, anchorId: "" });
});

test("already-recorded does not wait on the project Candidate catalog", () => {
  expect(resolveInvestigationCandidateReturn({
    candidateId: "run-112-dimensional-stability",
    inspectionLoaded: true,
    recordedReviewCandidateIds: recorded,
    knownCandidateIds: null,
  }).status).toBe("already-recorded");
});

test("a known unrecorded Candidate is a review return with decision prefill", () => {
  const resolved = resolveInvestigationCandidateReturn({
    candidateId: "run-114-one-card-release-window",
    inspectionLoaded: true,
    recordedReviewCandidateIds: recorded,
    knownCandidateIds: known,
  });
  expect(resolved).toEqual({
    status: "review-returned",
    candidateId: "run-114-one-card-release-window",
  });
  expect(investigationCandidateReturnPrefill(resolved)).toEqual({
    candidateId: "run-114-one-card-release-window",
    anchorId: "run-114-one-card-release-window-review",
  });
});

test("loading inspection or catalog must not pretend a review returned", () => {
  expect(resolveInvestigationCandidateReturn({
    candidateId: "does-not-exist-xyz",
    inspectionLoaded: false,
    recordedReviewCandidateIds: [],
    knownCandidateIds: known,
  }).status).toBe("none");
  expect(resolveInvestigationCandidateReturn({
    candidateId: "does-not-exist-xyz",
    inspectionLoaded: true,
    recordedReviewCandidateIds: [],
    knownCandidateIds: null,
  }).status).toBe("none");
});

test("Investigation workbench classifies ?candidate= instead of treating any query as a return", async () => {
  const source = await Bun.file(new URL("./investigation-workbench.tsx", import.meta.url)).text();
  expect(source).toContain("resolveInvestigationCandidateReturn");
  expect(source).toContain("/candidates");
  expect(source).toContain("UNKNOWN CANDIDATE");
  expect(source).not.toContain("returnCandidateId ? \"decision\"");
  expect(source).not.toContain("prefillCandidateId = returnAlreadyRecorded ? null : returnCandidateId");
});
