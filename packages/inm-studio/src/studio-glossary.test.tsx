import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { GlossaryTerm, STUDIO_GLOSSARY } from "./studio-glossary";

test("Studio glossary covers the playtest industrial terms", () => {
  expect(Object.keys(STUDIO_GLOSSARY).sort()).toEqual([
    "conwip",
    "equiv",
    "guardrail-max",
    "immutable-result-authority",
    "pareto",
    "setup-campaign",
  ]);
  expect(STUDIO_GLOSSARY["immutable-result-authority"].sentence).toContain("hash-verified");
  expect(STUDIO_GLOSSARY.pareto.sentence).toContain("non-dominated");
  expect(STUDIO_GLOSSARY["guardrail-max"].sentence).toContain("regression");
  expect(STUDIO_GLOSSARY.equiv.sentence).toContain("equivalent WIP");
  expect(STUDIO_GLOSSARY.conwip.sentence).toContain("reopen");
  expect(STUDIO_GLOSSARY["setup-campaign"].sentence).toContain("changeover");
  for (const entry of Object.values(STUDIO_GLOSSARY)) {
    expect(entry.doc.startsWith("docs/design/")).toBe(true);
    expect(entry.sentence.split(" ").length).toBeGreaterThan(6);
    expect(entry.sentence.endsWith(".")).toBe(true);
  }
});

test("glossary terms expose a hover and focus sentence without rewriting the domain word", () => {
  const html = renderToStaticMarkup(
    <>
      <GlossaryTerm term="immutable-result-authority" />
      <GlossaryTerm term="pareto">PARETO FRONTIER</GlossaryTerm>
      <GlossaryTerm term="guardrail-max">MAX 0.000000</GlossaryTerm>
      <GlossaryTerm term="equiv" />
      <GlossaryTerm term="conwip" />
      <GlossaryTerm term="setup-campaign" />
    </>,
  );
  expect(html).toContain("IMMUTABLE RESULT AUTHORITY");
  expect(html).toContain("PARETO FRONTIER");
  expect(html).toContain("MAX 0.000000");
  expect(html).toContain("EQUIV");
  expect(html).toContain("CONWIP");
  expect(html).toContain("setup-campaign");
  expect(html).toContain("docs/design/design-programs");
  expect(html).toContain("docs/design/wip-release-control");
  expect(html).toContain('data-testid="glossary-conwip"');
  expect(html).toContain("tabindex=\"0\"");
});
