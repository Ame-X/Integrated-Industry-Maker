import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  hostPathLeak,
  listedProjectIdentity,
  UnknownCandidateIdentity,
  UnknownInvestigationIdentity,
} from "./unknown-identity";

test("unknown investigation id renders an unknown-identity message with no host path", () => {
  expect(listedProjectIdentity("does-not-exist-xyz", [
    { id: "run-105-layer-two-quality" },
    { id: "run-110-furnace-supply" },
  ])).toBe("unknown");

  const html = renderToStaticMarkup(<UnknownInvestigationIdentity id="does-not-exist-xyz" />);
  expect(html).toContain("UNKNOWN INVESTIGATION");
  expect(html).toContain("does-not-exist-xyz");
  expect(html).toContain('data-testid="unknown-investigation"');
  expect(html).not.toContain("INVESTIGATION UNAVAILABLE");
  expect(html).not.toContain("studio.request-failed");
  expect(html).not.toContain("ENOENT");
  expect(html).not.toContain("/workspace/");
  expect(html).not.toContain("manifest.json");
  expect(hostPathLeak(html)).toBeFalse();
});

test("unknown experiment candidate renders an unknown-identity message with no host path", () => {
  expect(listedProjectIdentity("does-not-exist", [
    { id: "current-dispatch-policy" },
    { id: "setup-aware-dispatch" },
  ])).toBe("unknown");

  const html = renderToStaticMarkup(<UnknownCandidateIdentity id="does-not-exist" />);
  expect(html).toContain("UNKNOWN CANDIDATE");
  expect(html).toContain("does-not-exist");
  expect(html).toContain('data-testid="unknown-candidate"');
  expect(html).not.toContain("EVALUATION FAILED");
  expect(html).not.toContain("studio.request-failed");
  expect(html).not.toContain("ENOENT");
  expect(html).not.toContain("/workspace/");
  expect(html).not.toContain("candidate.json");
  expect(hostPathLeak(html)).toBeFalse();
});

test("listed identity waits for the project catalog before calling a route unknown", () => {
  expect(listedProjectIdentity(null, [{ id: "known" }])).toBe("none");
  expect(listedProjectIdentity("does-not-exist-xyz", null)).toBe("loading");
  expect(listedProjectIdentity("run-105-layer-two-quality", [
    { id: "run-105-layer-two-quality" },
  ])).toBe("known");
});

test("host-path leak detector recognizes the Studio ENOENT dump", () => {
  expect(hostPathLeak(
    "[studio.request-failed] Cannot read JSON /workspace/Integrated-Industry-Maker/examples/memory-fab/investigations/does-not-exist-xyz/manifest.json: ENOENT: no such file or directory",
  )).toBeTrue();
  expect(hostPathLeak("Investigation 'does-not-exist-xyz' is not in this project")).toBeFalse();
  expect(hostPathLeak("Candidate 'does-not-exist' is not in this project")).toBeFalse();
});
