import { describe, expect, test } from "bun:test";
import {
  formatCount,
  formatMetric,
  formatMetricChange,
  formatOutcomeValue,
  formatPercent,
  formatSignedMetric,
  MISSING_METRIC,
} from "./metric-format";

const olderCurrentFactoryMetrics = {
  averageWip: 20.227458333333335,
  onTimeLots: 12,
  throughputPerMinute: 22,
};

describe("Studio metric formatting", () => {
  test("missing averageWipEquivalentUnits and similar optional metrics format as an em dash", () => {
    expect(formatMetric(undefined)).toBe(MISSING_METRIC);
    expect(formatMetric(null)).toBe(MISSING_METRIC);
    expect(formatMetric(Number.NaN)).toBe(MISSING_METRIC);
    expect(formatMetric(Number.POSITIVE_INFINITY)).toBe(MISSING_METRIC);
    expect(formatMetric("20.23")).toBe(MISSING_METRIC);
    expect(formatCount(undefined)).toBe(MISSING_METRIC);
    expect(formatPercent(undefined)).toBe(MISSING_METRIC);
    expect(formatSignedMetric(undefined, 6)).toBe(MISSING_METRIC);
    expect(formatOutcomeValue("contractFulfillment", undefined)).toBe(MISSING_METRIC);
    expect(formatOutcomeValue("completedLots", undefined)).toBe(MISSING_METRIC);
    expect(() => formatMetric((olderCurrentFactoryMetrics as { averageWipEquivalentUnits?: number }).averageWipEquivalentUnits))
      .not.toThrow();
    expect(formatMetric((olderCurrentFactoryMetrics as { averageWipEquivalentUnits?: number }).averageWipEquivalentUnits))
      .toBe("—");
    expect(formatMetricChange(
      (olderCurrentFactoryMetrics as { averageWipEquivalentUnits?: number }).averageWipEquivalentUnits,
      (undefined as { averageWipEquivalentUnits?: number } | undefined)?.averageWipEquivalentUnits,
    )).toBe("— → —");
    expect(formatCount(({} as { onTimeLots?: number }).onTimeLots)).toBe("—");
    expect(formatMetric(({} as { throughputPerMinute?: number }).throughputPerMinute)).toBe("—");
  });

  test("present numbers keep their fixed-digit projection", () => {
    expect(formatMetric(20.227458333333335, 2)).toBe("20.23");
    expect(formatMetric(22, 2)).toBe("22.00");
    expect(formatMetricChange(20.227458333333335, 16.324858333333335, 2)).toBe("20.23 → 16.32");
    expect(formatCount(olderCurrentFactoryMetrics.onTimeLots)).toBe("12");
    expect(formatSignedMetric(-5.80687, 6)).toBe("-5.806870");
    expect(formatSignedMetric(2.519409, 6)).toBe("+2.519409");
    expect(formatPercent(0.76)).toBe("76.0%");
    expect(formatOutcomeValue("contractFulfillment", 0.76)).toBe("76.0%");
    expect(formatOutcomeValue("completedLots", 12)).toBe("12");
    expect(formatOutcomeValue("averageCycleTime", 1.25)).toBe("1.250");
  });
});
