import assert from "node:assert/strict";
import test from "node:test";
import { bookmarkFor, bookmarkPages, pdfPageOnCommit, toggleBookmark } from "./pdf-navigation.ts";
import type { PdfMark } from "./files.ts";

test("an empty or invalid draft does not navigate", () => {
  for (const draft of ["", " ", "-", "1.5", "Infinity", "NaN"]) {
    assert.equal(pdfPageOnCommit(draft, 20), null);
  }
});

test("a valid page number is committed and clamped to the document", () => {
  assert.equal(pdfPageOnCommit("12", 20), 12);
  assert.equal(pdfPageOnCommit("0", 20), 1);
  assert.equal(pdfPageOnCommit("-4", 20), 1);
  assert.equal(pdfPageOnCommit("99", 20), 20);
});

test("bookmark pages are sorted and listed once per page", () => {
  const marks: PdfMark[] = [
    { id: "a", t: "bookmark", page: 4 },
    { id: "b", t: "hl", page: 1, color: "#ffe066", rects: [[0, 0, 1, 1]], text: "hi" },
    { id: "c", t: "bookmark", page: 4 },
    { id: "d", t: "bookmark", page: 0 },
  ];
  assert.deepEqual(bookmarkPages(marks), [0, 4]);
  assert.deepEqual(bookmarkPages([]), []);
  assert.equal(bookmarkFor(marks, 4)?.id, "a");
  assert.equal(bookmarkFor(marks, 9), undefined);
});

test("toggling a bookmark adds it, then removes only that page's bookmark", () => {
  const highlight: PdfMark = { id: "h", t: "hl", page: 2, color: "#ffe066", rects: [], text: "keep" };
  const added = toggleBookmark([highlight], 2, "b1");
  assert.equal(added.length, 2);
  assert.deepEqual(bookmarkPages(added), [2]);
  assert.equal(bookmarkFor(added, 2)?.id, "b1");
  const added2 = toggleBookmark(added, 5, "b2");
  assert.deepEqual(bookmarkPages(added2), [2, 5]);
  const removed = toggleBookmark(added2, 2, "ignored");
  assert.deepEqual(bookmarkPages(removed), [5]);
  assert.ok(removed.includes(highlight)); // highlights and notes are untouched
});
