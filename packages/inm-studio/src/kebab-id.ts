/** HTML `pattern` for lowercase kebab-case ids.

Chromium compiles `pattern` with the `v` flag. A trailing `-` inside `[]`
(`[a-z0-9-]`) is an invalid character class, so the constraint is dropped.
Keep the hyphen outside a class (`|`) so the same language as
`/^[a-z0-9][a-z0-9-]*$/` actually runs.
*/
export const KEBAB_ID_PATTERN = "[a-z0-9]([a-z0-9]|-)*";

export const kebabIdConstraint = new RegExp(`^(?:${KEBAB_ID_PATTERN})$`, "v");

export function isKebabId(value: string): boolean {
  return kebabIdConstraint.test(value);
}
