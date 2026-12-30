export type CopyOutcome = { ok: true } | { ok: false; reason: string };

export type SummaryStats = {
  sum: number;
  avg: number;
  median: number;
  count: number;
  min: number;
  max: number;
};

export type SummaryKey = "sum" | "avg" | "median" | "count" | "min" | "max";
export type SummaryEntry = { key: SummaryKey; label: string; short: string; value: string };

/** Format a summary number the same way the Sheets status bar shows it. */
export function formatSummaryNumber(n: number): string {
  return Math.abs(n) >= 1000 ? n.toLocaleString("en-US", { maximumFractionDigits: 2 }) : String(Math.round(n * 100) / 100);
}

/**
 * The totals that can be copied. An incomplete or missing summary offers nothing,
 * so only totals that cover the entire selection are shown.
 */
export function summaryCopyEntries(summary: SummaryStats | "too-large" | null): SummaryEntry[] {
  if (!summary || summary === "too-large") return [];
  return [
    { key: "sum", label: "Sum", short: "Sum", value: formatSummaryNumber(summary.sum) },
    { key: "avg", label: "Average", short: "Avg", value: formatSummaryNumber(summary.avg) },
    { key: "median", label: "Median", short: "Median", value: formatSummaryNumber(summary.median) },
    { key: "count", label: "Count", short: "Numeric", value: String(summary.count) },
    { key: "min", label: "Minimum", short: "Min", value: formatSummaryNumber(summary.min) },
    { key: "max", label: "Maximum", short: "Max", value: formatSummaryNumber(summary.max) },
  ];
}

/** Copy one total value to the clipboard, returning a result instead of throwing when access is blocked. */
export async function copySummaryValue(
  value: string,
  writeText?: (value: string) => Promise<void>,
): Promise<CopyOutcome> {
  const writer =
    writeText ??
    (typeof navigator !== "undefined" && typeof navigator.clipboard?.writeText === "function"
      ? (v: string) => navigator.clipboard.writeText(v)
      : null);
  if (!writer) {
    return { ok: false, reason: "Clipboard unavailable" };
  }
  try {
    await writer(value);
    return { ok: true };
  } catch {
    return { ok: false, reason: "Copy failed" };
  }
}
