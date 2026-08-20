import { expect, test } from "bun:test";
import { experimentProposalCountLabel } from "./experiment-proposal-chrome";

const desktopWidth = 1440;
const phoneWidth = 280;

function mediaBlocks(css: string, condition: string): string {
  const blocks: string[] = [];
  const needle = `@media (${condition})`;
  let from = 0;
  while (from < css.length) {
    const start = css.indexOf(needle, from);
    if (start < 0) break;
    const open = css.indexOf("{", start);
    if (open < 0) break;
    let depth = 0;
    let i = open;
    for (; i < css.length; i++) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}") {
        depth--;
        if (depth === 0) {
          blocks.push(css.slice(open + 1, i));
          from = i + 1;
          break;
        }
      }
    }
    if (depth !== 0) break;
  }
  return blocks.join("\n");
}

function declarations(css: string, selector: string): Record<string, string> {
  const out: Record<string, string> = {};
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`${escaped}\\s*\\{([^}]+)\\}`, "g");
  for (const match of css.matchAll(re)) {
    const body = match[1];
    if (!body) continue;
    for (const decl of body.split(";")) {
      const idx = decl.indexOf(":");
      if (idx < 0) continue;
      const prop = decl.slice(0, idx).trim();
      const value = decl.slice(idx + 1).trim();
      if (prop) out[prop] = value;
    }
  }
  return out;
}

function assertFindableProposalStrip(css: string) {
  const strip = declarations(css, ".candidate-tabs");
  const chip = declarations(css, ".candidate-tabs button");

  expect(strip["display"]).toBe("flex");
  expect(strip["overflow-x"]).not.toBe("auto");
  expect(chip["min-width"]).not.toBe("max-content");

  const wraps = strip["flex-wrap"] === "wrap";
  const stacks = strip["flex-direction"] === "column";
  expect(wraps || stacks).toBe(true);

  if (chip["min-width"]) {
    const parsed = Number.parseInt(chip["min-width"], 10);
    if (Number.isFinite(parsed)) expect(parsed).toBeLessThanOrEqual(phoneWidth);
  }
}

test("REVIEW TARGET names the exact project-local proposal count", () => {
  expect(experimentProposalCountLabel(0)).toBe("0 PROJECT-LOCAL PROPOSALS");
  expect(experimentProposalCountLabel(1)).toBe("1 PROJECT-LOCAL PROPOSALS");
  expect(experimentProposalCountLabel(35)).toBe("35 PROJECT-LOCAL PROPOSALS");
});

test("1440 desktop and 280 phone wrap or stack every experiment proposal chip", async () => {
  const css = await Bun.file(new URL("./styles.css", import.meta.url)).text();
  const desktop = css.slice(0, css.indexOf("@media"));
  const narrow = mediaBlocks(css, "max-width: 700px");
  expect(desktop.length).toBeGreaterThan(0);
  expect(narrow.length).toBeGreaterThan(0);
  expect(desktopWidth).toBeGreaterThan(700);
  expect(phoneWidth).toBeLessThan(700);

  assertFindableProposalStrip(desktop);
  assertFindableProposalStrip(narrow);

  const desktopStrip = declarations(desktop, ".candidate-tabs");
  const phoneStrip = declarations(narrow, ".candidate-tabs");
  const phoneChip = declarations(narrow, ".candidate-tabs button");
  expect(desktopStrip["flex-wrap"]).toBe("wrap");
  expect(phoneStrip["flex-direction"]).toBe("column");
  expect(phoneChip["width"]).toBe("100%");
  expect(phoneChip["white-space"]).toBe("normal");
});

test("Experiment workbench projects the proposal count into REVIEW TARGET chrome", async () => {
  const source = await Bun.file(new URL("./experiment-workbench.tsx", import.meta.url)).text();
  expect(source).toContain("experimentProposalCountLabel");
  expect(source).toContain("REVIEW TARGET");
  expect(source).toContain("data-testid=\"experiment-proposal-count\"");
  expect(source).toContain("data-testid=\"candidate-tabs\"");
  expect(source).toContain("candidates.map");
});
