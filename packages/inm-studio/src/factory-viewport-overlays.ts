export const FACTORY_INSPECT_HINT_COPY = {
  action: "CLICK A MACHINE OR BELT",
  purpose: "INSPECT INDUSTRIAL STATE",
} as const;

export const FACTORY_STATUS_LEGEND_IDS = [
  "idle",
  "sleeping",
  "waiting-input",
  "processing",
  "blocked-output",
  "unpowered",
  "failed",
] as const;

export const FACTORY_NARROW_VIEWPORT_MAX_WIDTH = 700;
export const FACTORY_OVERLAY_INSET = 18;
export const FACTORY_OVERLAY_BOTTOM = 16;
export const FACTORY_NARROW_OVERLAY_INSET = 10;
export const FACTORY_NARROW_OVERLAY_BOTTOM = 10;
export const FACTORY_OVERLAY_GAP = 16;

export type OverlayBox = {
  left: number;
  bottom: number;
  width: number;
  height: number;
};

export function overlayBoxesOverlap(left: OverlayBox, right: OverlayBox): boolean {
  return left.left < right.left + right.width
    && left.left + left.width > right.left
    && left.bottom < right.bottom + right.height
    && left.bottom + left.height > right.bottom;
}

export function factoryViewportOverlayLayout(input: {
  viewportWidth: number;
  legendWidth: number;
  hintWidth: number;
  overlayHeight: number;
}): { legend: OverlayBox | null; hint: OverlayBox } {
  const narrow = input.viewportWidth <= FACTORY_NARROW_VIEWPORT_MAX_WIDTH;
  const inset = narrow ? FACTORY_NARROW_OVERLAY_INSET : FACTORY_OVERLAY_INSET;
  const bottom = narrow ? FACTORY_NARROW_OVERLAY_BOTTOM : FACTORY_OVERLAY_BOTTOM;
  const innerWidth = Math.max(0, input.viewportWidth - inset * 2);
  const hintWidth = Math.min(input.hintWidth, innerWidth);
  const centeredHint = {
    left: inset + Math.max(0, (innerWidth - hintWidth) / 2),
    bottom,
    width: hintWidth,
    height: input.overlayHeight,
  };

  if (narrow) return { legend: null, hint: centeredHint };

  const legendWidth = Math.min(input.legendWidth, innerWidth);
  const fitsOnOneRow = legendWidth + FACTORY_OVERLAY_GAP + hintWidth <= innerWidth;
  if (fitsOnOneRow) {
    return {
      legend: { left: inset, bottom, width: legendWidth, height: input.overlayHeight },
      hint: {
        left: input.viewportWidth - inset - hintWidth,
        bottom,
        width: hintWidth,
        height: input.overlayHeight,
      },
    };
  }

  return {
    legend: {
      left: inset,
      bottom: bottom + input.overlayHeight + 10,
      width: legendWidth,
      height: input.overlayHeight,
    },
    hint: {
      left: inset,
      bottom,
      width: hintWidth,
      height: input.overlayHeight,
    },
  };
}
