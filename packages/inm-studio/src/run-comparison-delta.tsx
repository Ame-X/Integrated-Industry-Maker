import type { JSX } from "react";

/** Presentation polarity only. Core verdict remains Objective-score classification. */
export type CompareDeltaPolarity = "higher-is-better" | "lower-is-better";
export type CompareDeltaTone = "improved" | "regressed" | "unchanged";

export function compareDeltaTone(
  value: number,
  polarity: CompareDeltaPolarity,
  epsilon = 1e-12,
): CompareDeltaTone {
  if (!Number.isFinite(value) || Math.abs(value) <= epsilon) return "unchanged";
  const increase = value > 0;
  if (polarity === "higher-is-better") return increase ? "improved" : "regressed";
  return increase ? "regressed" : "improved";
}

export function signedCompareDelta(value: number, digits = 3): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(digits)}`;
}

export function CompareDeltaValue({
  value,
  polarity,
  digits = 3,
  suffix,
  as: Tag = "b",
}: {
  value: number;
  polarity: CompareDeltaPolarity;
  digits?: number;
  suffix?: string;
  as?: "b" | "em";
}): JSX.Element {
  const tone = compareDeltaTone(value, polarity);
  return (
    <Tag className={tone} data-delta-tone={tone}>
      {`${signedCompareDelta(value, digits)}${suffix ? ` ${suffix}` : ""}`}
    </Tag>
  );
}
