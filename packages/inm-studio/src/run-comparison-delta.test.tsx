import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  CompareDeltaValue,
  compareDeltaTone,
  signedCompareDelta,
} from "./run-comparison-delta";

test("cost and loss increases are regressions, not success-green", () => {
  expect(compareDeltaTone(40, "lower-is-better")).toBe("regressed");
  expect(compareDeltaTone(0.042661, "lower-is-better")).toBe("regressed");
  expect(compareDeltaTone(3.241999, "higher-is-better")).toBe("improved");
  expect(compareDeltaTone(-40, "lower-is-better")).toBe("improved");
  expect(compareDeltaTone(-0.042661, "lower-is-better")).toBe("improved");
  expect(compareDeltaTone(-3.241999, "higher-is-better")).toBe("regressed");
});

test("zero deltas are unchanged and must not look like a win", () => {
  expect(compareDeltaTone(0, "lower-is-better")).toBe("unchanged");
  expect(compareDeltaTone(0, "higher-is-better")).toBe("unchanged");
  expect(compareDeltaTone(1e-15, "lower-is-better")).toBe("unchanged");
  expect(signedCompareDelta(0, 0)).toBe("+0");
});

test("compare paints the 115→116 cost/loss increases as regressions", () => {
  const html = renderToStaticMarkup(<>
    <CompareDeltaValue value={3.241999} polarity="higher-is-better" digits={6} />
    <CompareDeltaValue value={40} polarity="lower-is-better" digits={0} />
    <CompareDeltaValue value={0} polarity="lower-is-better" digits={0} suffix="CELLS" />
    <CompareDeltaValue value={0} polarity="lower-is-better" suffix="s" />
    <CompareDeltaValue value={0.042661} polarity="lower-is-better" digits={6} as="em" />
  </>);

  expect(html).toContain('data-delta-tone="improved"');
  expect(html).toContain("+3.241999");
  expect(html).toContain('<b class="regressed" data-delta-tone="regressed">+40</b>');
  expect(html).toContain('data-delta-tone="unchanged"');
  expect(html).toContain("+0 CELLS");
  expect(html).toContain("+0.000 s");
  expect(html).toContain('<em class="regressed" data-delta-tone="regressed">+0.042661</em>');
  expect(html).not.toMatch(/<b class="improved"[^>]*>\+40/);
  expect(html).not.toMatch(/<em class="improved"[^>]*>\+0\.042661/);
  expect(html).not.toMatch(/data-delta-tone="improved"[^>]*>\+0/);
});

test("Runs compare wires cost and loss to lower-is-better polarity", async () => {
  const source = await Bun.file(new URL("./main.tsx", import.meta.url)).text();
  const css = await Bun.file(new URL("./styles.css", import.meta.url)).text();

  expect(source).toContain("CompareDeltaValue");
  expect(source).toContain("value={comparison.delta.totalBuildCost}");
  expect(source).toContain('polarity="lower-is-better"');
  expect(source).toContain("value={bucket.scoreDelta}");
  expect(source).toContain('polarity="higher-is-better"');
  expect(source).toContain("value={comparison.delta.score}");

  expect(css).toContain(".run-delta-grid b.regressed");
  expect(css).toContain(".run-delta-grid b.unchanged");
  expect(css).toContain(".run-loss-list article em.regressed");
  expect(css).toContain(".run-loss-list article em.unchanged");
  expect(css).not.toMatch(/\.run-delta-grid b \{ color: #62cfb1;/);
  expect(css).not.toMatch(/\.run-loss-list article em \{[^}]*color: #65cdb1;/);
});
