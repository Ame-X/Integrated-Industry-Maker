import { expect, test } from "bun:test";
import { factoryWorldLoadingPresentation, initialStudioLoading, studioProjectSurfacePhase } from "./studio-surface-state";

test("project deep-links start in loading so the first React paint is not PROJECT UNAVAILABLE", () => {
  expect(initialStudioLoading("memory-fab", "overview")).toBe(true);
  expect(initialStudioLoading("memory-fab", "factory")).toBe(true);
  expect(initialStudioLoading("memory-fab", "designs")).toBe(false);
  expect(initialStudioLoading(null, "overview")).toBe(false);
});

test("missing project data with no error is a loading surface, not an error", () => {
  expect(studioProjectSurfacePhase({ hasProjectData: false, loading: false, error: null })).toBe("loading");
  expect(studioProjectSurfacePhase({ hasProjectData: false, loading: true, error: null })).toBe("loading");
  expect(studioProjectSurfacePhase({ hasProjectData: false, loading: false, error: "boom" })).toBe("error");
  expect(studioProjectSurfacePhase({ hasProjectData: true, loading: true, error: null })).toBe("ready");
});

test("world loading never blocks already-visible inspector tiles", () => {
  expect(factoryWorldLoadingPresentation({ worldPainted: false, inspectorOpen: false })).toEqual({
    kind: "replace",
    label: "Loading factory world…",
  });
  expect(factoryWorldLoadingPresentation({ worldPainted: false, inspectorOpen: true })).toEqual({
    kind: "aside",
    label: "Loading factory world…",
  });
  expect(factoryWorldLoadingPresentation({ worldPainted: true, inspectorOpen: true })).toEqual({ kind: "none" });
  expect(factoryWorldLoadingPresentation({ worldPainted: true, inspectorOpen: false })).toEqual({ kind: "none" });
});
