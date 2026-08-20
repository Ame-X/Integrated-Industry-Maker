import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { IndustrialInvestigationSummary } from "@inm/core";
import {
  InvestigationListItem,
  investigationEntryCountLabel,
  investigationListMeta,
} from "./investigation-list";

function summary(
  id: string,
  name: string,
  entryCount: number,
  lastKind: "observation" | "hypothesis" | "decision" | null = "decision",
): IndustrialInvestigationSummary {
  return {
    id,
    name,
    question: `Question for ${id}`,
    entryCount,
    lastEntry: lastKind ? {
      id: `${id}-latest`,
      sequence: entryCount,
      kind: lastKind,
      author: "agent",
      statement: "latest",
    } : null,
  };
}

const collidingOpenQuestions = [
  summary("back-end-wip-next-step", "Back-end WIP next step", 10, "observation"),
  summary("current-inspection-starvation", "Current inspection starvation", 1, "decision"),
  summary("inspection-starvation-next-step", "Inspection starvation next step", 22, "decision"),
  summary("run-105-layer-two-quality", "Run 105 layer-two quality requalification", 4, "decision"),
  summary("run-110-furnace-supply-boundary", "Run 110 Furnace Supply Boundary", 4, "decision"),
  summary("run-110-probe-queue-convergence", "Run 110 Probe queue convergence", 9, "decision"),
  summary("run-112-layer-two-dimensional", "Run 112 Layer-two Dimensional Stability", 4, "decision"),
  summary("run-114-back-end-die-handoff", "Run 114 back-end die handoff", 5, "observation"),
  summary("run-114-furnace-supply-phase-control", "Run 114 Furnace Supply Phase Control", 4, "decision"),
  summary("empty-new-question", "Empty new question", 0, null),
];

test("entry count labels are ordinary English, never a two-digit identity glyph", () => {
  expect(investigationEntryCountLabel(0)).toBe("0 entries");
  expect(investigationEntryCountLabel(1)).toBe("1 entry");
  expect(investigationEntryCountLabel(4)).toBe("4 entries");
  expect(investigationEntryCountLabel(10)).toBe("10 entries");
  expect(investigationListMeta(summary("run-105-layer-two-quality", "Run 105", 4)))
    .toBe("4 entries · decision · agent");
  expect(investigationListMeta(summary("empty-new-question", "Empty", 0, null)))
    .toBe("0 entries · NO ENTRIES YET");
});

test("OPEN QUESTIONS rail does not render colliding unlabeled entry counts as identity", () => {
  const html = collidingOpenQuestions.map((item) => renderToStaticMarkup(
    <InvestigationListItem item={item} selected={item.id === "run-105-layer-two-quality"} onSelect={() => undefined} />,
  )).join("\n");

  expect(html).not.toMatch(/>0\d</);
  expect(html).not.toContain(">04<");
  expect(html).not.toContain(">01<");
  expect(html).not.toContain(">10<");
  expect(html).not.toContain(">22<");
  expect(html.match(/>4 entries · decision · agent</g)?.length).toBe(4);
  expect(html).toContain("1 entry · decision · agent");
  expect(html).toContain("10 entries · observation · agent");
  expect(html).toContain("0 entries · NO ENTRIES YET");

  for (const item of collidingOpenQuestions) {
    expect(html).toContain(`<strong>${item.name}</strong>`);
    expect(html).toContain(`<code class="investigation-list-id">${item.id}</code>`);
    expect(html).toContain(`data-testid="investigation-${item.id}"`);
  }

  const identityGlyphs = [...html.matchAll(/>(\d{2})</g)].map((match) => match[1]);
  expect(identityGlyphs).toEqual([]);
});
