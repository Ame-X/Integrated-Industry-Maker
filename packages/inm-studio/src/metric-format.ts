export const MISSING_METRIC = "—";

export function isPresentNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function formatMetric(value: unknown, digits = 2): string {
  return isPresentNumber(value) ? value.toFixed(digits) : MISSING_METRIC;
}

export function formatMetricChange(from: unknown, to: unknown, digits = 2): string {
  return `${formatMetric(from, digits)} → ${formatMetric(to, digits)}`;
}

export function formatCount(value: unknown): string {
  return isPresentNumber(value) ? String(value) : MISSING_METRIC;
}

export function formatSignedMetric(value: unknown, digits = 3): string {
  if (!isPresentNumber(value)) return MISSING_METRIC;
  return `${value >= 0 ? "+" : ""}${value.toFixed(digits)}`;
}

export function formatPercent(value: unknown): string {
  return isPresentNumber(value) ? `${(value * 100).toFixed(1)}%` : MISSING_METRIC;
}

export function formatOutcomeValue(metric: string, value: unknown): string {
  if (metric === "contractFulfillment" || metric === "firstPassYield") return formatPercent(value);
  if (!isPresentNumber(value)) return MISSING_METRIC;
  return Number.isInteger(value) ? String(value) : value.toFixed(3);
}
