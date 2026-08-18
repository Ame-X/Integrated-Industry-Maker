export const INVESTIGATION_AUTHORING_ID = "investigation-authoring";
export const INVESTIGATION_AUTHORING_HASH = `#${INVESTIGATION_AUTHORING_ID}`;

export interface InvestigationAuthoringField {
  focus(): void;
}

export interface InvestigationAuthoringForm {
  scrollIntoView(options?: ScrollIntoViewOptions): void;
  querySelector(selectors: string): InvestigationAuthoringField | null;
}

export interface InvestigationAuthoringRoot {
  hash: string;
  getElementById(id: string): InvestigationAuthoringForm | null;
}

/** True when a next-action CTA or copied URL targets the append form. */
export function isInvestigationAuthoringHash(hashOrHref: string): boolean {
  return hashOrHref === INVESTIGATION_AUTHORING_HASH
    || hashOrHref.endsWith(INVESTIGATION_AUTHORING_HASH);
}

/**
 * Native fragment navigation runs before the async Investigation fetch paints
 * `#investigation-authoring`, and `body` overflow is hidden. Retry after load.
 */
export function revealInvestigationAuthoring(root: InvestigationAuthoringRoot): boolean {
  if (!isInvestigationAuthoringHash(root.hash)) return false;
  const form = root.getElementById(INVESTIGATION_AUTHORING_ID);
  if (!form) return false;
  form.scrollIntoView({ block: "start" });
  form.querySelector("input, select, textarea")?.focus();
  return true;
}

export function documentInvestigationAuthoringRoot(): InvestigationAuthoringRoot {
  return {
    get hash() {
      return window.location.hash;
    },
    getElementById(id) {
      const element = document.getElementById(id);
      if (!element) return null;
      return {
        scrollIntoView(options) {
          element.scrollIntoView(options);
        },
        querySelector(selectors) {
          const field = element.querySelector(selectors);
          return field instanceof HTMLElement ? field : null;
        },
      };
    },
  };
}
