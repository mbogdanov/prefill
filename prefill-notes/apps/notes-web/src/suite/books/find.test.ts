import assert from "node:assert/strict";
import test from "node:test";
import { findPages, MAX_BOOK_HITS } from "./find.ts";

test("findPages returns every occurrence on a page with exact offsets and snippets", async () => {
  const pages = [
    "Intro with no match",
    "The cat sat. A cat ran. Another cat slept near the CAT door.",
    "cat at the end, and cat again",
  ];
  const result = await findPages(
    "cat",
    pages.length,
    (i) => pages[i],
    () => false,
    () => {},
  );
  assert.equal(result.skipped, 0);
  assert.deepEqual(
    result.rows.map((h) => [h.page, h.segment.start, h.segment.end, h.segment.quote]),
    [
      [1, 4, 7, "cat"],
      [1, 15, 18, "cat"],
      [1, 32, 35, "cat"],
      [1, 51, 54, "CAT"],
      [2, 0, 3, "cat"],
      [2, 20, 23, "cat"],
    ],
  );
  for (const hit of result.rows) {
    assert.equal(pages[hit.page].slice(hit.segment.start, hit.segment.end), hit.segment.quote);
    assert.ok(hit.text.includes(hit.segment.quote));
  }
});

test("findPages keeps skipped pages, cancellation and progress behavior", async () => {
  const progressCalls: number[] = [];
  const result = await findPages(
    "note",
    pagesWithFailure().length,
    (i) => {
      if (i === 1) throw new Error("unreadable");
      return pagesWithFailure()[i];
    },
    () => false,
    (rows) => progressCalls.push(rows.length),
  );
  assert.equal(result.skipped, 1);
  assert.deepEqual(
    result.rows.map((h) => [h.page, h.segment.start]),
    [
      [0, 0],
      [0, 15],
      [11, 7],
      [11, 16],
    ],
  );
  assert.deepEqual(progressCalls, [2, 2]);

  const cancelled = await findPages("note", 2, () => "note", () => true, () => {});
  assert.equal(cancelled.rows.length, 0);
});

test("findPages caps total hits for very common queries", async () => {
  const text = "a ".repeat(500);
  const result = await findPages(
    "a",
    3,
    () => text,
    () => false,
    () => {},
  );
  assert.equal(result.rows.length, MAX_BOOK_HITS);
  for (const hit of result.rows) {
    assert.equal(hit.segment.quote, "a");
  }
  assert.equal(result.rows.at(-1)!.segment.start, (MAX_BOOK_HITS - 1) * 2);
});

function pagesWithFailure(): string[] {
  const pages = Array.from({ length: 12 }, () => "");
  pages[0] = "note first and note second";
  pages[11] = "twelve note and note";
  return pages;
}
