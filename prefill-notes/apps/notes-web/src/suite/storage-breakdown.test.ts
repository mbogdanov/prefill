import assert from "node:assert/strict";
import { test } from "node:test";
import { summarizeStorage } from "./storage-breakdown.ts";

const item = (id: string, size: number, trashed = false) => ({ id, size, data: { driveTrash: trashed ? 10 : undefined } });
const bytes = (i: ReturnType<typeof item>) => i.size;

test("separates live and trashed counts and bytes", () => {
  const out = summarizeStorage([item("a", 100), item("b", 250, true), item("c", 50), item("d", 400, true)], bytes);
  assert.deepEqual(out, { live: { count: 2, bytes: 150 }, trash: { count: 2, bytes: 650 } });
});

test("handles an empty Trash and empty store cleanly", () => {
  const out = summarizeStorage([item("a", 100)], bytes);
  assert.deepEqual(out, { live: { count: 1, bytes: 100 }, trash: { count: 0, bytes: 0 } });
  assert.deepEqual(summarizeStorage([], bytes), { live: { count: 0, bytes: 0 }, trash: { count: 0, bytes: 0 } });
});

test("counts trashed items with zero measured bytes but adds no bytes", () => {
  const out = summarizeStorage([item("a", 0, true), item("b", 0), item("c", 10, true)], bytes);
  assert.deepEqual(out, { live: { count: 1, bytes: 0 }, trash: { count: 2, bytes: 10 } });
});
