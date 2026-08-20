import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  InvestigationCreateForm,
  investigationCreateExampleId,
  investigationCreateIdCollision,
} from "./investigation-create";

const EXISTING = [
  "inspection-starvation-next-step",
  "back-end-wip-next-step",
] as const;

describe("Investigation create form errors", () => {
  test("create 409 while the form is open renders the server code and sentence", () => {
    const html = renderToStaticMarkup(<InvestigationCreateForm
      error="[investigation.exists] Investigation 'inspection-starvation-next-step' already exists"
      loading={false}
      existingIds={EXISTING}
      onSubmit={() => {}}
    />);

    expect(html).toContain("data-testid=\"investigation-create\"");
    expect(html).toContain("CREATE FROM CURRENT EVIDENCE");
    expect(html).toContain("data-testid=\"investigation-create-error\"");
    expect(html).toContain("CREATE FAILED");
    expect(html).toContain("investigation.exists");
    expect(html).toContain("Investigation &#x27;inspection-starvation-next-step&#x27; already exists");
    expect(html).toContain("role=\"alert\"");
    expect(html).not.toContain("placeholder=\"inspection-starvation-next-step\"");
  });

  test("other create 4xx while the form is open renders the server reason", () => {
    const html = renderToStaticMarkup(<InvestigationCreateForm
      error="[investigation.invalid-id] Investigation id must use lowercase kebab-case"
      loading={false}
      existingIds={EXISTING}
      onSubmit={() => {}}
    />);

    expect(html).toContain("data-testid=\"investigation-create-error\"");
    expect(html).toContain("CREATE FAILED");
    expect(html).toContain("investigation.invalid-id");
    expect(html).toContain("Investigation id must use lowercase kebab-case");
    expect(html).toContain("CREATE FROM CURRENT EVIDENCE");
  });

  test("a colliding typed ID warns before submit", () => {
    const html = renderToStaticMarkup(<InvestigationCreateForm
      error={null}
      loading={false}
      existingIds={EXISTING}
      draftId="inspection-starvation-next-step"
      onSubmit={() => {}}
    />);

    expect(html).toContain("data-testid=\"investigation-create-collision\"");
    expect(html).toContain("Investigation &#x27;inspection-starvation-next-step&#x27; already exists");
    expect(html).toContain("Change the ID before creating");
    expect(html).not.toContain("data-testid=\"investigation-create-error\"");
  });

  test("example ID never collides with an existing Investigation", () => {
    expect(EXISTING).toContain("inspection-starvation-next-step");
    expect(investigationCreateExampleId(EXISTING)).toBe("new-industrial-question");
    expect(investigationCreateExampleId(["new-industrial-question"])).toBe("next-industrial-question");
    expect(investigationCreateExampleId([
      "new-industrial-question",
      "next-industrial-question",
      "fresh-industrial-question",
    ])).toBe("new-industrial-question-2");

    const html = renderToStaticMarkup(<InvestigationCreateForm
      error={null}
      loading={false}
      existingIds={EXISTING}
      onSubmit={() => {}}
    />);
    expect(html).toContain("placeholder=\"new-industrial-question\"");
    expect(html).not.toContain("placeholder=\"inspection-starvation-next-step\"");
  });

  test("collision helper names the existing Investigation", () => {
    expect(investigationCreateIdCollision("inspection-starvation-next-step", EXISTING))
      .toBe("Investigation 'inspection-starvation-next-step' already exists");
    expect(investigationCreateIdCollision("  inspection-starvation-next-step  ", EXISTING))
      .toBe("Investigation 'inspection-starvation-next-step' already exists");
    expect(investigationCreateIdCollision("new-industrial-question", EXISTING)).toBeNull();
    expect(investigationCreateIdCollision("", EXISTING)).toBeNull();
  });
});
