import { requiresFullProjectData, type StudioView } from "./routes";

export type StudioProjectSurfacePhase = "loading" | "ready" | "error";

export function initialStudioLoading(projectId: string | null, view: StudioView): boolean {
  return Boolean(projectId && requiresFullProjectData(view));
}

export function studioProjectSurfacePhase(input: {
  hasProjectData: boolean;
  loading: boolean;
  error: string | null;
}): StudioProjectSurfacePhase {
  if (input.hasProjectData) return "ready";
  if (input.error && !input.loading) return "error";
  return "loading";
}

export type FactoryWorldLoadingPresentation =
  | { kind: "none" }
  | { kind: "replace"; label: string }
  | { kind: "aside"; label: string };

const WORLD_LOADING_LABEL = "Loading factory world…";

export function factoryWorldLoadingPresentation(input: {
  worldPainted: boolean;
  inspectorOpen: boolean;
}): FactoryWorldLoadingPresentation {
  if (input.worldPainted) return { kind: "none" };
  if (input.inspectorOpen) {
    return { kind: "aside", label: WORLD_LOADING_LABEL };
  }
  return { kind: "replace", label: WORLD_LOADING_LABEL };
}
