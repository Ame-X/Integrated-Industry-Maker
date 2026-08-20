import { expect, test } from "bun:test";
import { designProgramCountLabel, investigationQuestionCountLabel } from "./workbench-list-chrome";

const phoneWidth = 390;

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

function assertReachableStackedList(
  narrow: string,
  listSelector: string,
  titleSelector: string,
  buttonSelector: string,
) {
  const list = declarations(narrow, listSelector);
  const title = declarations(narrow, titleSelector);
  const button = declarations(narrow, buttonSelector);

  expect(list["display"]).toBe("flex");
  expect(list["flex-direction"]).toBe("column");
  expect(list["overflow-x"]).not.toBe("auto");
  expect(list["overflow-y"]).toBe("auto");
  expect(title["display"]).not.toBe("none");
  expect(title["display"]).toBe("flex");

  const minWidth = button["min-width"] ?? "0";
  expect(minWidth).not.toBe("220px");
  expect(Number.parseInt(minWidth, 10)).toBeLessThanOrEqual(phoneWidth);
}

test("list chrome names the exact Investigation and Design counts", () => {
  expect(investigationQuestionCountLabel(undefined)).toBe("—");
  expect(investigationQuestionCountLabel(1)).toBe("1 question");
  expect(investigationQuestionCountLabel(12)).toBe("12 questions");
  expect(designProgramCountLabel(1)).toBe("1 program");
  expect(designProgramCountLabel(13)).toBe("13 programs");
});

test("390 workbench lists stack every item and keep the count visible", async () => {
  const css = await Bun.file(new URL("./styles.css", import.meta.url)).text();
  const narrow = mediaBlocks(css, "max-width: 700px");
  expect(narrow.length).toBeGreaterThan(0);

  assertReachableStackedList(
    narrow,
    ".investigation-list",
    ".investigation-list-title",
    ".investigation-list > button",
  );
  assertReachableStackedList(
    narrow,
    ".design-program-list",
    ".design-list-title",
    ".design-program-list > button",
  );

  const investigationTitle = declarations(narrow, ".investigation-list > button strong");
  expect(investigationTitle["white-space"]).toBe("normal");
  const designTitle = declarations(narrow, ".design-program-list strong");
  expect(designTitle["white-space"]).toBe("normal");

  const investigationWorkbench = declarations(narrow, ".investigation-workbench");
  const designWorkbench = declarations(narrow, ".design-workbench");
  expect(investigationWorkbench["grid-template"]).not.toContain("150px");
  expect(designWorkbench["grid-template"]).not.toContain("150px");
  expect(investigationWorkbench["grid-template"]).toContain("minmax(220px, 48vh)");
  expect(designWorkbench["grid-template"]).toContain("minmax(220px, 48vh)");
});

test("Investigation and Design workbenches project the count into list chrome", async () => {
  const investigation = await Bun.file(new URL("./investigation-workbench.tsx", import.meta.url)).text();
  const design = await Bun.file(new URL("./design-workbench.tsx", import.meta.url)).text();

  expect(investigation).toContain("investigationQuestionCountLabel");
  expect(investigation).toContain("OPEN QUESTIONS");
  expect(design).toContain("designProgramCountLabel");
  expect(design).toContain("PROJECT-LOCAL PROGRAMS");
});
