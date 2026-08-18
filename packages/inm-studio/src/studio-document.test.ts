import { expect, test } from "bun:test";
import { studioBootMarkup, studioDocumentHtml } from "./studio-document";

test("Studio HTML paints chrome and a loading state before the bundle runs", () => {
  const html = studioDocumentHtml();
  expect(html).toContain("<!doctype html>");
  expect(html).toContain('data-testid="studio-first-paint"');
  expect(html).toContain("INM Studio");
  expect(html).toContain("LOADING");
  expect(html).not.toContain("about:blank");
  expect(html).toContain("/main.js");
  expect(html.indexOf("studio-first-paint")).toBeLessThan(html.indexOf("/main.js"));
});

test("boot markup names the deep-linked project surface", () => {
  const markup = studioBootMarkup("memory-fab", "designs");
  expect(markup).toContain("memory-fab");
  expect(markup).toContain("designs · memory-fab");
  expect(markup).toContain("Opening project");
});
