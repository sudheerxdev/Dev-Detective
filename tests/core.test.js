import test from "node:test";
import assert from "node:assert/strict";

import {
  cap01,
  clampToRange,
  safeRatio,
  scoreFromRatio,
  daysSinceDate,
  formatPercent,
  joinRepoNames,
  dedupe,
  escapeMarkdown,
  getSeverity,
  severityToChipClass,
  mapWithConcurrency
} from "../src/utils/core.js";

test("cap01 clamps finite numbers to [0, 1] and defaults non-finite values to 0", () => {
  assert.equal(cap01(-0.5), 0);
  assert.equal(cap01(0.42), 0.42);
  assert.equal(cap01(1.8), 1);
  assert.equal(cap01(Number.NaN), 0);
  assert.equal(cap01(Number.POSITIVE_INFINITY), 0);
});

test("clampToRange and scoreFromRatio enforce expected numeric bounds", () => {
  assert.equal(clampToRange(12, 0, 10), 10);
  assert.equal(clampToRange(-3, 0, 10), 0);
  assert.equal(clampToRange(5, 0, 10), 5);

  assert.equal(scoreFromRatio(0.754), 75);
  assert.equal(scoreFromRatio(1.5), 100);
  assert.equal(scoreFromRatio(-1), 0);
});

test("safeRatio handles zero denominators safely", () => {
  assert.equal(safeRatio(5, 0), 0);
  assert.equal(safeRatio(3, 6), 0.5);
});

test("daysSinceDate computes elapsed whole days and handles invalid dates", () => {
  const now = Date.UTC(2026, 5, 10);
  const fiveDaysAgo = new Date(now - 5 * 86400000).toISOString();

  assert.equal(daysSinceDate(fiveDaysAgo, now), 5);
  assert.equal(daysSinceDate("", now), Number.POSITIVE_INFINITY);
  assert.equal(daysSinceDate("not-a-date", now), Number.POSITIVE_INFINITY);
});

test("formatting and list helpers behave consistently", () => {
  assert.equal(formatPercent(0.678), "68%");
  assert.equal(joinRepoNames([]), "target repositories");
  assert.equal(joinRepoNames(["alpha", "beta"]), "`alpha`, `beta`");
  assert.deepEqual(dedupe(["js", "ts", "js", "py"]), ["js", "ts", "py"]);
  assert.equal(escapeMarkdown("a | b | c"), "a \\| b \\| c");
});

test("severity helpers map score thresholds accurately", () => {
  assert.equal(getSeverity(85), "good");
  assert.equal(getSeverity(55), "warn");
  assert.equal(getSeverity(20), "risk");

  assert.equal(severityToChipClass("good"), "chip-good");
  assert.equal(severityToChipClass("warn"), "chip-warn");
  assert.equal(severityToChipClass("risk"), "chip-risk");
});

test("mapWithConcurrency preserves input order and respects empty lists", async () => {
  assert.deepEqual(await mapWithConcurrency([], 3, async (x) => x), []);

  const items = [1, 2, 3, 4, 5];
  const results = await mapWithConcurrency(items, 2, async (value) => value * 10);
  assert.deepEqual(results, [10, 20, 30, 40, 50]);
});
