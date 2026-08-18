import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "bun:test";
import {
  DESIGN_AUTHORITY_COPY,
  DESIGN_CONTRACT_STACK_MAX_WIDTH,
  STUDIO_COMPACT_TOOLS_MAX_WIDTH,
  STUDIO_LAPTOP_MAX_WIDTH,
  STUDIO_NARROW_MAX_WIDTH,
  designContractLayout,
  designWorkbenchScrollOwner,
  headerIdentityChipsVisible,
  projectHeaderLayout,
} from "./studio-layout";

const styles = readFileSync(resolve(import.meta.dir, "styles.css"), "utf8");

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

describe("Studio laptop chrome", () => {
  test("1280 Factory header stacks title above tabs and keeps identity chips", () => {
    expect(projectHeaderLayout(1280)).toBe("laptop-stack");
    expect(projectHeaderLayout(STUDIO_LAPTOP_MAX_WIDTH)).toBe("laptop-stack");
    expect(projectHeaderLayout(STUDIO_LAPTOP_MAX_WIDTH + 1)).toBe("single-row");
    expect(projectHeaderLayout(STUDIO_NARROW_MAX_WIDTH)).toBe("phone-stack");
    expect(headerIdentityChipsVisible(1280)).toBe(true);
    expect(headerIdentityChipsVisible(STUDIO_COMPACT_TOOLS_MAX_WIDTH)).toBe(false);
  });

  test("laptop header CSS gives title and tabs separate rows without hiding chips", () => {
    const laptop = mediaBlock(STUDIO_LAPTOP_MAX_WIDTH);
    expect(laptop).toContain(".project-header { display: grid;");
    expect(laptop).toContain("grid-template-rows: 64px 54px");
    expect(laptop).toContain(".header-project { grid-row: 1; grid-column: 1;");
    expect(laptop).toContain(".header-tools { grid-row: 1; grid-column: 2;");
    expect(laptop).toContain(".project-nav { grid-row: 2; grid-column: 1 / -1;");
    expect(laptop).not.toContain(".compact-tools { display: none");
    expect(laptop).not.toContain(".project-local { display: none");

    const compact = mediaBlock(STUDIO_COMPACT_TOOLS_MAX_WIDTH);
    expect(compact).toContain(".compact-tools { display: none");
    expect(compact).not.toContain(".project-header { display: grid;");
  });
});

describe("Design workbench overflow", () => {
  test("authority copy is a contained sentence next to the empty-state label", () => {
    expect(DESIGN_AUTHORITY_COPY.heading).toBe("IMMUTABLE RESULT AUTHORITY");
    expect(DESIGN_AUTHORITY_COPY.sentence).toBe("Only hash-verified Design Runs may rank, continue, or promote.");
    expect(DESIGN_AUTHORITY_COPY.empty).toBe("NO DESIGN EVIDENCE YET · RUN A BOUNDED SEARCH");
  });

  test("1024-1280 stacks the Design contract instead of painting columns on each other", () => {
    expect(designContractLayout(1024)).toBe("two-column");
    expect(designContractLayout(DESIGN_CONTRACT_STACK_MAX_WIDTH)).toBe("two-column");
    expect(designContractLayout(DESIGN_CONTRACT_STACK_MAX_WIDTH + 1)).toBe("three-column");
    expect(designContractLayout(STUDIO_NARROW_MAX_WIDTH)).toBe("one-column");
  });

  test("laptop Design workbench uses the backdrop as the one scroll owner", () => {
    expect(designWorkbenchScrollOwner(1024)).toBe("backdrop");
    expect(designWorkbenchScrollOwner(1280)).toBe("backdrop");
    expect(designWorkbenchScrollOwner(STUDIO_NARROW_MAX_WIDTH)).toBe("workbench-panes");
  });

  test("Design CSS wraps Benchmark labels and scrolls the overlay, not competing panes", () => {
    expect(styles).toContain(".design-authority-copy {");
    expect(styles).toContain(".design-seed strong, .design-seed span { min-width: 0; overflow-wrap: anywhere;");
    expect(styles).toContain(".design-backdrop { overflow: auto;");
    expect(styles).toContain('.design-backdrop[data-scroll-owner="backdrop"]');

    const laptopDesign = mediaBlock(DESIGN_CONTRACT_STACK_MAX_WIDTH);
    expect(laptopDesign).toContain(".design-contract { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }");
    expect(laptopDesign).toContain(".design-run-control { grid-column: 1 / -1; }");
  });
});
