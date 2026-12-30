import assert from "node:assert/strict";
import test from "node:test";
import { copySummaryValue, formatSummaryNumber, summaryCopyEntries } from "./sheet-summary-copy.ts";

const stats = { sum: 1234.567, avg: 411.5223, median: 400, count: 3, min: 100, max: 800 };

test("summaryCopyEntries offers only totals for a complete selection", () => {
  assert.deepEqual(summaryCopyEntries(null), []);
  assert.deepEqual(summaryCopyEntries("too-large"), []);
  const entries = summaryCopyEntries(stats);
  assert.deepEqual(
    entries.map((e) => [e.key, e.label, e.value]),
    [
      ["sum", "Sum", "1,234.57"],
      ["avg", "Average", "411.52"],
      ["median", "Median", "400"],
      ["count", "Count", "3"],
      ["min", "Minimum", "100"],
      ["max", "Maximum", "800"],
    ],
  );
});

test("formatSummaryNumber matches the status bar formatting", () => {
  assert.equal(formatSummaryNumber(0.1 + 0.2), "0.3");
  assert.equal(formatSummaryNumber(1234.567), "1,234.57");
  assert.equal(formatSummaryNumber(-2500), "-2,500");
});

test("copySummaryValue copies only the value and reports blocked access", async () => {
  let written = "";
  const ok = await copySummaryValue("1,234.57", async (value) => {
    written = value;
  });
  assert.deepEqual(ok, { ok: true });
  assert.equal(written, "1,234.57");

  const denied = await copySummaryValue("1,234.57", async () => {
    throw new Error("NotAllowedError");
  });
  assert.deepEqual(denied, { ok: false, reason: "Copy failed" });
});
