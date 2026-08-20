import { expect, mock, test } from "bun:test";
import {
  INVESTIGATION_AUTHORING_HASH,
  INVESTIGATION_AUTHORING_ID,
  isInvestigationAuthoringHash,
  revealInvestigationAuthoring,
  type InvestigationAuthoringForm,
  type InvestigationAuthoringRoot,
} from "./investigation-authoring-hash";

function authoringRoot(options: {
  hash: string;
  form?: InvestigationAuthoringForm | null;
}): InvestigationAuthoringRoot {
  return {
    hash: options.hash,
    getElementById(id) {
      if (id !== INVESTIGATION_AUTHORING_ID) return null;
      return options.form ?? null;
    },
  };
}

test("Core next-action hrefs and copied Investigation URLs target the append form", () => {
  expect(isInvestigationAuthoringHash(INVESTIGATION_AUTHORING_HASH)).toBe(true);
  expect(isInvestigationAuthoringHash(
    "/memory-fab/investigations/run-105-layer-two-quality#investigation-authoring",
  )).toBe(true);
  expect(isInvestigationAuthoringHash(
    "/memory-fab/investigations/run-105-layer-two-quality?candidate=particle-suppression#investigation-authoring",
  )).toBe(true);
  expect(isInvestigationAuthoringHash("/memory-fab/investigations/run-105-layer-two-quality")).toBe(false);
  expect(isInvestigationAuthoringHash("#candidate-session")).toBe(false);
});

test("authoring hash does not scroll before the async inspection paints the form", () => {
  const scrollIntoView = mock(() => {});
  expect(revealInvestigationAuthoring(authoringRoot({
    hash: INVESTIGATION_AUTHORING_HASH,
    form: null,
  }))).toBe(false);
  expect(scrollIntoView).not.toHaveBeenCalled();
});

test("after the Investigation fetch, the authoring hash is retried into view and focuses the first field", () => {
  const scrollIntoView = mock(() => {});
  const focus = mock(() => {});
  const form: InvestigationAuthoringForm = {
    scrollIntoView,
    querySelector(selectors) {
      expect(selectors).toBe("input, select, textarea");
      return { focus };
    },
  };

  expect(revealInvestigationAuthoring(authoringRoot({
    hash: INVESTIGATION_AUTHORING_HASH,
    form: null,
  }))).toBe(false);

  expect(revealInvestigationAuthoring(authoringRoot({
    hash: INVESTIGATION_AUTHORING_HASH,
    form,
  }))).toBe(true);
  expect(scrollIntoView).toHaveBeenCalledTimes(1);
  expect(scrollIntoView).toHaveBeenCalledWith({ block: "start" });
  expect(focus).toHaveBeenCalledTimes(1);
});

test("a non-authoring hash never claims the append form", () => {
  const scrollIntoView = mock(() => {});
  expect(revealInvestigationAuthoring(authoringRoot({
    hash: "",
    form: {
      scrollIntoView,
      querySelector: () => ({ focus: mock(() => {}) }),
    },
  }))).toBe(false);
  expect(scrollIntoView).not.toHaveBeenCalled();
});
