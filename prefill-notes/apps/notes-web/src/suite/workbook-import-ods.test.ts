import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { initSync } from "@ironcalc/wasm-xlsx";
import { importTabsInPlace, openWorkbook } from "./workbook.ts";

initSync({ module: readFileSync(new URL("wasm_bg.wasm", import.meta.resolve("@ironcalc/wasm-xlsx"))) });

test("importTabsInPlace adds parsed ODS tabs without clobbering existing sheets or duplicate names", () => {
  const model = openWorkbook({
    tabs: [{ name: "Budget", cells: { A1: "Existing", B1: "10" } }],
  });
  try {
    // Shape returned by parseOds for an ODS with two "Budget" tabs and one "Notes" tab.
    const tabs = [
      { name: "Budget", cells: { A1: "New", B1: "00123" } },
      { name: "Budget", cells: { A1: "=1+2" } },
      { name: "Notes", cells: { A1: "Hello" } },
    ];
    assert.equal(tabs.length, 3);
    const first = importTabsInPlace(model, tabs);
    assert.equal(first, 1);
    const sheets = model.getWorksheetsProperties();
    assert.deepEqual(
      sheets.map((s) => s.name),
      ["Budget", "Budget (2)", "Budget (3)", "Notes"],
    );
    // Existing sheet is untouched.
    assert.equal(model.getFormattedCellValue(0, 1, 1), "Existing");
    assert.equal(model.getFormattedCellValue(0, 1, 2), "10");
    // Leading zeros and formulas survive the import.
    assert.equal(model.getFormattedCellValue(1, 1, 1), "New");
    assert.equal(model.getFormattedCellValue(1, 1, 2), "00123");
    assert.equal(model.getFormattedCellValue(2, 1, 1), "3");
    assert.equal(model.getFormattedCellValue(3, 1, 1), "Hello");
  } finally {
    model.free();
  }
});

test("importTabsInPlace rolls back added sheets when a cell cannot be imported", () => {
  const model = openWorkbook({
    tabs: [{ name: "Budget", cells: { A1: "Existing" } }],
  });
  try {
    assert.throws(() =>
      importTabsInPlace(model, [
        { name: "Good", cells: { A1: "ok" } },
        { name: "Bad", cells: { "not-an-address": "x" } },
      ]),
    );
    assert.deepEqual(
      model.getWorksheetsProperties().map((s) => s.name),
      ["Budget"],
    );
    assert.equal(model.getFormattedCellValue(0, 1, 1), "Existing");
  } finally {
    model.free();
  }
});
