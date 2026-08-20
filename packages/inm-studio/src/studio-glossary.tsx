import React from "react";

export const STUDIO_GLOSSARY = {
  "immutable-result-authority": {
    label: "IMMUTABLE RESULT AUTHORITY",
    sentence: "Only hash-verified Design Runs may rank, continue, or promote; excluded artifacts stay readable but have no authority.",
    doc: "docs/design/design-programs",
  },
  pareto: {
    label: "Pareto",
    sentence: "Retained non-dominated Design branches; only the policy-compliant leader is promotable.",
    doc: "docs/design/design-programs",
  },
  "guardrail-max": {
    label: "guardrail MAX",
    sentence: "The largest score regression a Candidate may take on any current-best operating case before KEEP is rejected.",
    doc: "docs/design/design-programs",
  },
  equiv: {
    label: "EQUIV",
    sentence: "Objective-owned equivalent WIP units that keep heterogeneous inventory comparable without hiding raw counts.",
    doc: "docs/design/inventory-accounting",
  },
  conwip: {
    label: "CONWIP",
    sentence: "Closed-loop admission that holds new lots until active WIP falls to the reopen watermark.",
    doc: "docs/design/wip-release-control",
  },
  "setup-campaign": {
    label: "setup-campaign",
    sentence: "A Blueprint rule that holds a changeover until enough ready lots share the next setup, or the hold deadline expires.",
    doc: "docs/design/setup-campaign-control",
  },
} as const;

export type StudioGlossaryId = keyof typeof STUDIO_GLOSSARY;

export function GlossaryTerm({
  term,
  children,
}: {
  term: StudioGlossaryId;
  children?: React.ReactNode;
}) {
  const entry = STUDIO_GLOSSARY[term];
  const label = children ?? entry.label;
  return (
    <span className="glossary-term" tabIndex={0} data-testid={`glossary-${term}`} data-glossary={term}>
      <abbr title={`${entry.sentence} See ${entry.doc}.`}>{label}</abbr>
      <span className="glossary-tooltip" role="tooltip">
        {entry.sentence}{" "}
        <code>{entry.doc}</code>
      </span>
    </span>
  );
}
