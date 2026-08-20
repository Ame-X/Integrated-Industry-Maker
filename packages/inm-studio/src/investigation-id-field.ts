/** Default kebab shown in the Investigation create ID field. */
export const INVESTIGATION_CREATE_ID_EXAMPLE = "inspection-starvation-next-step";

/** Default kebab shown in the Investigation append ID field. */
export const INVESTIGATION_APPEND_ID_EXAMPLE = "inspection-input-is-empty";

export const STUDIO_LAPTOP_WIDTH = 1280;
export const INVESTIGATION_BACKDROP_PADDING = 26;
export const INVESTIGATION_WORKBENCH_MAX_WIDTH = 1380;
export const INVESTIGATION_SIDEBAR_WIDTH = 292;
export const INVESTIGATION_STACKED_MAX_WIDTH = 700;
export const INVESTIGATION_MAIN_INLINE_PADDING = 24;
export const INVESTIGATION_CREATE_MAX_WIDTH = 880;
export const INVESTIGATION_CREATE_INLINE_PADDING = 23;
export const INVESTIGATION_ENTRY_GRID_INLINE_PADDING = 14;
export const INVESTIGATION_ID_FONT_PX = 10;
/** Conservative DM Mono advance at the form's 10px size. */
export const INVESTIGATION_ID_MONO_ADVANCE = 0.62;
/** Input padding + border on both inline sides. */
export const INVESTIGATION_ID_INLINE_CHROME = 22;

export function investigationWorkbenchWidth(viewportWidth: number): number {
  return Math.min(
    INVESTIGATION_WORKBENCH_MAX_WIDTH,
    Math.max(0, viewportWidth - INVESTIGATION_BACKDROP_PADDING * 2),
  );
}

export function investigationMainInnerWidth(viewportWidth: number): number {
  const workbench = investigationWorkbenchWidth(viewportWidth);
  const stacked = viewportWidth <= INVESTIGATION_STACKED_MAX_WIDTH;
  const column = stacked ? workbench : Math.max(0, workbench - INVESTIGATION_SIDEBAR_WIDTH);
  return Math.max(0, column - INVESTIGATION_MAIN_INLINE_PADDING * 2);
}

export function investigationCreateIdFieldWidth(viewportWidth: number): number {
  const inner = investigationMainInnerWidth(viewportWidth);
  const form = Math.min(INVESTIGATION_CREATE_MAX_WIDTH, inner);
  return Math.max(0, form - INVESTIGATION_CREATE_INLINE_PADDING * 2);
}

export function investigationAppendIdFieldWidth(viewportWidth: number): number {
  return Math.max(
    0,
    investigationMainInnerWidth(viewportWidth) - INVESTIGATION_ENTRY_GRID_INLINE_PADDING * 2,
  );
}

export function kebabTextWidthPx(id: string): number {
  return id.length * INVESTIGATION_ID_FONT_PX * INVESTIGATION_ID_MONO_ADVANCE;
}

export function kebabFitsIdField(id: string, fieldWidth: number): boolean {
  return kebabTextWidthPx(id) + INVESTIGATION_ID_INLINE_CHROME <= fieldWidth;
}

export function investigationIdFieldReadableAt(viewportWidth: number): {
  create: boolean;
  append: boolean;
  createWidth: number;
  appendWidth: number;
} {
  const createWidth = investigationCreateIdFieldWidth(viewportWidth);
  const appendWidth = investigationAppendIdFieldWidth(viewportWidth);
  return {
    create: kebabFitsIdField(INVESTIGATION_CREATE_ID_EXAMPLE, createWidth),
    append: kebabFitsIdField(INVESTIGATION_APPEND_ID_EXAMPLE, appendWidth),
    createWidth,
    appendWidth,
  };
}
