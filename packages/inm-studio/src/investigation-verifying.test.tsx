import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  InvestigationVerifyingState,
  investigationVerifyingState,
} from "./investigation-verifying";

test("listed Investigation verifying copy uses the human name and entry count, not only the kebab", () => {
  expect(investigationVerifyingState({
    selectedId: "inspection-starvation-next-step",
    summary: { name: "Inspection starvation next step", entryCount: 22 },
  })).toEqual({
    title: "Inspection starvation next step",
    identity: "inspection-starvation-next-step",
    progress: "still checking 22 entries",
  });
  expect(investigationVerifyingState({
    selectedId: "one-observation",
    summary: { name: "One observation", entryCount: 1 },
  }).progress).toBe("still checking 1 entry");
});

test("verifying state shows a spinner, progress, and human title instead of a bare kebab headline", () => {
  const html = renderToStaticMarkup(<InvestigationVerifyingState
    selectedId="inspection-starvation-next-step"
    summary={{ name: "Inspection starvation next step", entryCount: 22 }}
  />);

  expect(html).toContain("VERIFYING EVIDENCE CHAIN");
  expect(html).toContain("<h2>Inspection starvation next step</h2>");
  expect(html).not.toContain("<h2>inspection-starvation-next-step</h2>");
  expect(html).toContain("inspection-starvation-next-step");
  expect(html).toContain("still checking 22 entries");
  expect(html).toContain('class="loading-bar"');
  expect(html).toContain('data-testid="investigation-verifying"');
  expect(html).toContain('role="status"');
  expect(html).toContain('aria-busy="true"');
});

test("deep-link verifying without a list summary still shows motion", () => {
  const html = renderToStaticMarkup(
    <InvestigationVerifyingState selectedId="inspection-starvation-next-step" />,
  );
  expect(html).toContain("<h2>inspection-starvation-next-step</h2>");
  expect(html).toContain("still checking evidence chain");
  expect(html).toContain('class="loading-bar"');
});

test("Investigation workbench mounts the verifying state instead of a kebab-only headline", async () => {
  const source = await Bun.file(new URL("./investigation-workbench.tsx", import.meta.url)).text();
  const css = await Bun.file(new URL("./styles.css", import.meta.url)).text();
  expect(source).toContain("InvestigationVerifyingState");
  expect(source).not.toContain("<h2>{selectedId}</h2>");
  expect(css).toContain(".investigation-verifying .loading-bar");
  expect(css).toContain("@keyframes loading-slide");
});
