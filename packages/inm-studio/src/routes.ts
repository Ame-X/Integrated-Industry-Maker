import type { StudioSelection } from "./selection";

export type AssetKind = "devices" | "resources" | "processes" | "routes";
export type StudioView = "overview" | "factory" | "runs" | "designs" | "investigations" | "catalog" | "analysis" | "experiments";

export function requiresFullProjectData(view: StudioView, unrecognizedPath?: string | null): boolean {
  if (unrecognizedPath) return false;
  return view !== "experiments" && view !== "designs" && view !== "investigations";
}

export interface StudioRoute {
  projectId: string | null;
  view: StudioView;
  experimentId: string | null;
  candidateId: string | null;
  designProgramId: string | null;
  designRunId: string | null;
  investigationId: string | null;
  selection: StudioSelection | null;
  assetKind: AssetKind | null;
  assetId: string | null;
  diagnosticId: string | null;
  unrecognizedPath: string | null;
}

const STUDIO_STATIC_PATHS = new Set(["/main.js", "/main.js.map", "/main.css"]);

export function isStudioDocumentPath(pathname: string): boolean {
  if (pathname === "/") return true;
  if (STUDIO_STATIC_PATHS.has(pathname)) return false;
  if (pathname === "/api" || pathname.startsWith("/api/")) return false;
  return /^\/[^/]+(?:\/.*)?$/.test(pathname);
}

export const projectPath = (projectId: string) => `/${encodeURIComponent(projectId)}`;
export const viewPath = (projectId: string, view: Exclude<StudioView, "overview">) => `${projectPath(projectId)}/${view}`;
export const factoryObjectPath = (projectId: string, selection?: StudioSelection | null, runId?: string | null) =>
  `${viewPath(projectId, "factory")}${selection ? `/${selection.kind === "device" ? "devices" : "connections"}/${encodeURIComponent(selection.id)}` : ""}${runId ? `?run=${encodeURIComponent(runId)}` : ""}`;
export const factoryRunId = (search = window.location.search): string | null => new URLSearchParams(search).get("run");
export const runComparisonPath = (projectId: string, fromRunId?: string | null, toRunId?: string | null) => {
  const path = viewPath(projectId, "runs");
  return fromRunId && toRunId
    ? `${path}?from=${encodeURIComponent(fromRunId)}&to=${encodeURIComponent(toRunId)}`
    : path;
};
export const runComparisonIds = (search = window.location.search): { fromRunId: string | null; toRunId: string | null } => {
  const params = new URLSearchParams(search);
  return { fromRunId: params.get("from"), toRunId: params.get("to") };
};
export const catalogPath = (projectId: string, kind?: AssetKind | null, assetId?: string | null) => `${viewPath(projectId, "catalog")}${kind ? `/${kind}` : ""}${kind && assetId ? `/${encodeURIComponent(assetId)}` : ""}`;
export const analysisPath = (projectId: string, diagnosticId?: string | null) => `${viewPath(projectId, "analysis")}${diagnosticId ? `/diagnostics/${encodeURIComponent(diagnosticId)}` : ""}`;
export const experimentPath = (projectId: string, experimentId?: string, candidateId?: string) => `${projectPath(projectId)}/experiments${experimentId ? `/${encodeURIComponent(experimentId)}` : ""}${candidateId ? `/candidates/${encodeURIComponent(candidateId)}` : ""}`;
export const designPath = (projectId: string, programId?: string, runId?: string) => `${projectPath(projectId)}/designs${programId ? `/${encodeURIComponent(programId)}` : ""}${runId ? `/runs/${encodeURIComponent(runId)}` : ""}`;
export const investigationPath = (projectId: string, investigationId?: string) =>
  `${projectPath(projectId)}/investigations${investigationId ? `/${encodeURIComponent(investigationId)}` : ""}`;

export function projectLocation(pathname = window.location.pathname, search = window.location.search): string {
  return `${pathname}${search}`;
}

export function overlayReturnPath(projectId: string, state: unknown): string | null {
  if (!state || typeof state !== "object" || !("inmOverlayFrom" in state)) return null;
  const value = (state as { inmOverlayFrom?: unknown }).inmOverlayFrom;
  if (typeof value !== "string") return null;
  const root = projectPath(projectId);
  const pathOnly = value.split(/[?#]/, 1)[0] ?? value;
  return pathOnly === root || pathOnly.startsWith(`${root}/`) ? value : null;
}

export function overlayClosePath(
  projectId: string,
  view: StudioView,
  state: unknown,
  subject?: {
    experimentId?: string | null;
    designProgramId?: string | null;
    investigationId?: string | null;
    diagnosticId?: string | null;
    assetKind?: AssetKind | null;
  },
): string {
  const from = overlayReturnPath(projectId, state);
  if (from) return from;
  if (view === "designs" && subject?.designProgramId) return designPath(projectId);
  if (view === "experiments" && subject?.experimentId) return experimentPath(projectId);
  if (view === "investigations" && subject?.investigationId) return investigationPath(projectId);
  if (view === "analysis" && subject?.diagnosticId) return analysisPath(projectId);
  if (view === "catalog" && subject?.assetKind) return catalogPath(projectId);
  return projectPath(projectId);
}

function emptyStudioRoute(projectId: string | null = null, unrecognizedPath: string | null = null): StudioRoute {
  return {
    projectId,
    view: "overview",
    experimentId: null,
    candidateId: null,
    designProgramId: null,
    designRunId: null,
    investigationId: null,
    selection: null,
    assetKind: null,
    assetId: null,
    diagnosticId: null,
    unrecognizedPath,
  };
}

export function studioRoute(pathname = window.location.pathname): StudioRoute {
  const segments = pathname.split("/").filter(Boolean);
  try {
    const projectId = segments[0] ? decodeURIComponent(segments[0]) : null;
    const base = emptyStudioRoute(projectId);
    if (segments.length === 1 && projectId) return base;
    if (projectId && segments[1] === "factory") {
      if (segments.length === 2) return { ...base, view: "factory" };
      if (segments.length === 4) {
        const kind = segments[2] === "devices" ? "device" : segments[2] === "connections" ? "connection" : null;
        if (kind) return { ...base, view: "factory", selection: { kind, id: decodeURIComponent(segments[3]!) } };
      }
    }
    if (projectId && segments.length === 2 && segments[1] === "runs") return { ...base, view: "runs" };
    if (projectId && segments[1] === "catalog" && segments.length <= 4) {
      const kind = segments[2] && ["devices", "resources", "processes", "routes"].includes(segments[2]) ? segments[2] as AssetKind : null;
      return { ...base, view: "catalog", assetKind: kind, assetId: kind && segments[3] ? decodeURIComponent(segments[3]) : null };
    }
    if (projectId && segments[1] === "analysis" && (segments.length === 2 || (segments.length === 4 && segments[2] === "diagnostics"))) {
      return { ...base, view: "analysis", diagnosticId: segments[3] ? decodeURIComponent(segments[3]) : null };
    }
    if ((segments.length === 2 || segments.length === 3) && segments[1] === "experiments") return {
      ...base, view: "experiments", experimentId: segments[2] ? decodeURIComponent(segments[2]) : "",
    };
    if (segments.length === 5 && segments[1] === "experiments" && segments[3] === "candidates") return {
      ...base, view: "experiments", experimentId: decodeURIComponent(segments[2]!), candidateId: decodeURIComponent(segments[4]!),
    };
    if ((segments.length === 2 || segments.length === 3) && segments[1] === "designs") return {
      ...base, view: "designs", designProgramId: segments[2] ? decodeURIComponent(segments[2]) : "",
    };
    if (segments.length === 5 && segments[1] === "designs" && segments[3] === "runs") return {
      ...base, view: "designs", designProgramId: decodeURIComponent(segments[2]!), designRunId: decodeURIComponent(segments[4]!),
    };
    if ((segments.length === 2 || segments.length === 3) && segments[1] === "investigations") return {
      ...base, view: "investigations", investigationId: segments[2] ? decodeURIComponent(segments[2]) : "",
    };
    if (projectId && segments.length >= 2) {
      return emptyStudioRoute(projectId, segments.slice(1).map((segment) => decodeURIComponent(segment)).join("/"));
    }
  } catch { /* malformed encoding falls back to the launcher */ }
  return emptyStudioRoute();
}
