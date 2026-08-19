import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "bun:test";
import {
  FACTORY_INSPECT_HINT_COPY,
  FACTORY_NARROW_VIEWPORT_MAX_WIDTH,
  FACTORY_OVERLAY_BOTTOM,
  FACTORY_OVERLAY_GAP,
  FACTORY_OVERLAY_INSET,
  FACTORY_STATUS_LEGEND_IDS,
  factoryViewportOverlayLayout,
  overlayBoxesOverlap,
  type OverlayBox,
} from "./factory-viewport-overlays";

function overlappingFactoryBottomLayout(input: {
  viewportWidth: number;
  legendWidth: number;
  hintWidth: number;
  overlayHeight: number;
}): { legend: OverlayBox; hint: OverlayBox } {
  return {
    legend: {
      left: FACTORY_OVERLAY_INSET,
      bottom: FACTORY_OVERLAY_BOTTOM,
      width: input.legendWidth,
      height: input.overlayHeight,
    },
    hint: {
      left: input.viewportWidth / 2 - input.hintWidth / 2,
      bottom: FACTORY_OVERLAY_BOTTOM,
      width: input.hintWidth,
      height: input.overlayHeight,
    },
  };
}

const main = readFileSync(resolve(import.meta.dir, "main.tsx"), "utf8");
const styles = readFileSync(resolve(import.meta.dir, "styles.css"), "utf8");

function cssRule(source: string, selector: string): string {
  const marker = `${selector} {`;
  const start = source.indexOf(marker);
  expect(start).toBeGreaterThan(-1);
  let depth = 0;
  for (let index = start; index < source.length; index++) {
    if (source[index] === "{") depth++;
    else if (source[index] === "}") {
      depth--;
      if (depth === 0) return source.slice(start, index + 1);
    }
  }
  throw new Error(`Unclosed rule ${selector}`);
}

function mediaBlock(maxWidth: number): string {
  const marker = `@media (max-width: ${maxWidth}px)`;
  const start = styles.indexOf(marker);
  expect(start).toBeGreaterThan(-1);
  let depth = 0;
  for (let index = start; index < styles.length; index++) {
    if (styles[index] === "{") depth++;
    else if (styles[index] === "}") {
      depth--;
      if (depth === 0) return styles.slice(start, index + 1);
    }
  }
  throw new Error(`Unclosed media query ${marker}`);
}

const OVERLAY_HEIGHT = 34;
const LEGEND_WIDTH = 540;
const HINT_WIDTH = 320;
const REPRO_VIEWPORTS = [950, 1024, 1100, 1280];
const LAYOUT_VIEWPORTS = [1920, 1440, 1280, 1100, 1024, 950, 820, 701, 390];

describe("Factory viewport status legend vs inspect hint", () => {
  test("the pre-fix absolute bottom chips occupy the same pixels", () => {
    for (const viewportWidth of REPRO_VIEWPORTS) {
      const legacy = overlappingFactoryBottomLayout({
        viewportWidth,
        legendWidth: LEGEND_WIDTH,
        hintWidth: HINT_WIDTH,
        overlayHeight: OVERLAY_HEIGHT,
      });
      expect(overlayBoxesOverlap(legacy.legend, legacy.hint)).toBe(true);
    }
  });

  test("the shared bottom chrome keeps the full inspect hint off the legend", () => {
    expect(FACTORY_STATUS_LEGEND_IDS).toEqual([
      "idle",
      "sleeping",
      "waiting-input",
      "processing",
      "blocked-output",
      "unpowered",
      "failed",
    ]);
    expect(`${FACTORY_INSPECT_HINT_COPY.action} ${FACTORY_INSPECT_HINT_COPY.purpose}`)
      .toBe("CLICK A MACHINE OR BELT INSPECT INDUSTRIAL STATE");
    for (const viewportWidth of LAYOUT_VIEWPORTS) {
      const layout = factoryViewportOverlayLayout({
        viewportWidth,
        legendWidth: LEGEND_WIDTH,
        hintWidth: HINT_WIDTH,
        overlayHeight: OVERLAY_HEIGHT,
      });
      if (viewportWidth <= FACTORY_NARROW_VIEWPORT_MAX_WIDTH) {
        expect(layout.legend).toBeNull();
        expect(layout.hint.width).toBeGreaterThan(0);
        continue;
      }
      expect(layout.legend).not.toBeNull();
      if (!layout.legend) continue;
      expect(overlayBoxesOverlap(layout.legend, layout.hint)).toBe(false);
      if (layout.hint.bottom === layout.legend.bottom) {
        expect(layout.hint.left - (layout.legend.left + layout.legend.width))
          .toBeGreaterThanOrEqual(FACTORY_OVERLAY_GAP);
      }
    }
  });

  test("Studio mounts legend and hint as flex siblings instead of stacked absolutes", () => {
    expect(main).toContain("data-testid=\"factory-bottom-chrome\"");
    expect(main).toContain("data-testid=\"factory-status-legend\"");
    expect(main).toContain("data-testid=\"factory-inspect-hint\"");
    expect(main).toContain(FACTORY_INSPECT_HINT_COPY.action);
    expect(main).toContain(FACTORY_INSPECT_HINT_COPY.purpose);
    expect(main).toContain("<b>INSPECT INDUSTRIAL STATE</b>");
    expect(main.indexOf("factory-status-legend")).toBeLessThan(main.indexOf("factory-inspect-hint"));

    const chrome = cssRule(styles, ".viewport-bottom-chrome");
    expect(chrome).toContain("display: flex;");
    expect(chrome).toContain("flex-wrap: wrap;");
    expect(chrome).toContain("justify-content: space-between;");
    expect(chrome).not.toContain("position: absolute; left: 18px; bottom: 16px;");

    const legend = cssRule(styles, ".legend");
    expect(legend).not.toContain("position: absolute");
    expect(legend).not.toContain(`bottom: ${FACTORY_OVERLAY_BOTTOM}px`);

    const hint = cssRule(styles, ".scene-selection-hint");
    expect(hint).not.toContain("position: absolute");
    expect(hint).not.toContain("left: 50%");
    expect(hint).not.toContain("transform: translateX(-50%)");
    expect(hint).toContain("white-space: nowrap");

    const narrow = mediaBlock(FACTORY_NARROW_VIEWPORT_MAX_WIDTH);
    expect(narrow).toContain(".legend, .scene-stats { display: none; }");
    expect(narrow).toContain(".viewport-bottom-chrome");
    expect(narrow).toContain("justify-content: center;");
  });
});
