export const STUDIO_LAPTOP_MAX_WIDTH = 1440;
export const DESIGN_CONTRACT_STACK_MAX_WIDTH = 1280;
export const STUDIO_COMPACT_TOOLS_MAX_WIDTH = 900;
export const STUDIO_NARROW_MAX_WIDTH = 700;

export const DESIGN_AUTHORITY_COPY = {
  heading: "IMMUTABLE RESULT AUTHORITY",
  sentence: "Only hash-verified Design Runs may rank, continue, or promote.",
  empty: "NO DESIGN EVIDENCE YET · RUN A BOUNDED SEARCH",
} as const;

export type ProjectHeaderLayout = "single-row" | "laptop-stack" | "phone-stack";
export type DesignContractLayout = "three-column" | "two-column" | "one-column";
export type DesignScrollOwner = "backdrop" | "workbench-panes";

export function projectHeaderLayout(viewportWidth: number): ProjectHeaderLayout {
  if (viewportWidth <= STUDIO_NARROW_MAX_WIDTH) return "phone-stack";
  if (viewportWidth <= STUDIO_LAPTOP_MAX_WIDTH) return "laptop-stack";
  return "single-row";
}

export function headerIdentityChipsVisible(viewportWidth: number): boolean {
  return viewportWidth > STUDIO_COMPACT_TOOLS_MAX_WIDTH;
}

export function designContractLayout(viewportWidth: number): DesignContractLayout {
  if (viewportWidth <= STUDIO_NARROW_MAX_WIDTH) return "one-column";
  if (viewportWidth <= DESIGN_CONTRACT_STACK_MAX_WIDTH) return "two-column";
  return "three-column";
}

export function designWorkbenchScrollOwner(viewportWidth: number): DesignScrollOwner {
  return viewportWidth <= STUDIO_NARROW_MAX_WIDTH ? "workbench-panes" : "backdrop";
}
