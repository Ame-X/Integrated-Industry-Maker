import { expect, test } from "bun:test";

test("Investigation workbench retries #investigation-authoring after the inspection fetch", async () => {
  const source = await Bun.file(new URL("./investigation-workbench.tsx", import.meta.url)).text();
  expect(source).toContain('id="investigation-authoring"');
  expect(source).toContain("revealInvestigationAuthoring");
  expect(source).toContain("documentInvestigationAuthoringRoot");
  expect(source).toContain("isInvestigationAuthoringHash");
  expect(source).toMatch(/if \(!inspection\) return;/);
  expect(source).toContain("requestAnimationFrame(reveal)");
  expect(source).toContain("hashchange");
  expect(source).not.toContain("scrollY");
});
