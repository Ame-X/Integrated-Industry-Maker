import { expect, test } from "bun:test";
import { isKebabId, KEBAB_ID_PATTERN, kebabIdConstraint } from "./kebab-id";

test("legacy trailing-hyphen class is not a valid Chromium HTML pattern", () => {
  expect(() => new RegExp("[a-z0-9][a-z0-9-]*", "v")).toThrow(SyntaxError);
});

test("investigation ID constraint is a valid HTML /v and JS pattern", () => {
  expect(() => new RegExp(KEBAB_ID_PATTERN, "v")).not.toThrow();
  expect(() => new RegExp(`^(?:${KEBAB_ID_PATTERN})$`, "v")).not.toThrow();
  expect(kebabIdConstraint.flags).toContain("v");
  expect(kebabIdConstraint.source).toBe(`^(?:${KEBAB_ID_PATTERN})$`);
});

test("investigation ID pattern rejects space, uppercase, leading hyphen, and empty-after-space", () => {
  expect(isKebabId("INVALID ID")).toBe(false);
  expect(isKebabId("Invalid")).toBe(false);
  expect(isKebabId("-leading")).toBe(false);
  expect(isKebabId("-")).toBe(false);
  expect(isKebabId(" ")).toBe(false);
  expect(isKebabId("   ")).toBe(false);
  expect(isKebabId("id with space")).toBe(false);
  expect(isKebabId("")).toBe(false);
});

test("investigation ID pattern accepts lowercase kebab-case", () => {
  expect(isKebabId("inspection-starvation-next-step")).toBe(true);
  expect(isKebabId("inspection-input-is-empty")).toBe(true);
  expect(isKebabId("a")).toBe(true);
  expect(isKebabId("a1-b2")).toBe(true);
});

test("create, append, and exact-Candidate id fields share the Chromium-valid pattern", async () => {
  const workbench = await Bun.file(new URL("./investigation-workbench.tsx", import.meta.url)).text();
  expect(workbench).not.toContain("[a-z0-9][a-z0-9-]*");
  expect(workbench).toContain("pattern={KEBAB_ID_PATTERN}");
  expect(workbench.match(/pattern=\{KEBAB_ID_PATTERN\}/g)?.length).toBeGreaterThanOrEqual(3);
});
