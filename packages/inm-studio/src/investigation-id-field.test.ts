import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "bun:test";
import {
  INVESTIGATION_APPEND_ID_EXAMPLE,
  INVESTIGATION_CREATE_ID_EXAMPLE,
  STUDIO_LAPTOP_WIDTH,
  investigationAppendIdFieldWidth,
  investigationCreateIdFieldWidth,
  investigationIdFieldReadableAt,
  kebabFitsIdField,
  kebabTextWidthPx,
} from "./investigation-id-field";

const workbench = readFileSync(resolve(import.meta.dir, "investigation-workbench.tsx"), "utf8");
const createForm = readFileSync(resolve(import.meta.dir, "investigation-create.tsx"), "utf8");
const styles = readFileSync(resolve(import.meta.dir, "styles.css"), "utf8");

test("1280 create and append ID fields are wider than the default kebab plus input chrome", () => {
  const layout = investigationIdFieldReadableAt(STUDIO_LAPTOP_WIDTH);
  expect(layout.createWidth).toBeGreaterThan(400);
  expect(layout.appendWidth).toBeGreaterThan(400);
  expect(layout.create).toBe(true);
  expect(layout.append).toBe(true);
  expect(kebabFitsIdField(INVESTIGATION_CREATE_ID_EXAMPLE, layout.createWidth)).toBe(true);
  expect(kebabFitsIdField(INVESTIGATION_APPEND_ID_EXAMPLE, layout.appendWidth)).toBe(true);
});

test("default kebabs would clip in the old 180px first column at 10px mono", () => {
  expect(kebabTextWidthPx(INVESTIGATION_CREATE_ID_EXAMPLE) + 22).toBeGreaterThan(180);
  expect(kebabFitsIdField(INVESTIGATION_CREATE_ID_EXAMPLE, 180)).toBe(false);
  expect(kebabFitsIdField(INVESTIGATION_APPEND_ID_EXAMPLE, investigationAppendIdFieldWidth(STUDIO_LAPTOP_WIDTH))).toBe(true);
  expect(kebabFitsIdField(INVESTIGATION_CREATE_ID_EXAMPLE, investigationCreateIdFieldWidth(STUDIO_LAPTOP_WIDTH))).toBe(true);
});

test("create and append ID fields own a full row, expose the default kebab as title, and do not sit in a 180px track", () => {
  expect(createForm).toContain("investigation-id-field");
  expect(createForm).toContain('data-testid="investigation-create-id"');
  expect(createForm).toContain("title={exampleId}");
  expect(workbench).toContain(`placeholder={INVESTIGATION_APPEND_ID_EXAMPLE}`);
  expect(workbench).toContain(`title={INVESTIGATION_APPEND_ID_EXAMPLE}`);
  expect(workbench).toContain('data-testid="investigation-append-id"');
  expect(workbench).toContain("investigation-id-field");
  expect(styles).toContain(".investigation-id-field { grid-column: 1 / -1;");
  expect(styles).toContain(".investigation-entry-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);");
  expect(styles).not.toContain("grid-template-columns: minmax(180px, 1fr) 130px 150px");
});
