import assert from "node:assert/strict";
import test from "node:test";
import { collapseAllFolders, hasExpandedFolders } from "./sidebar-collapse.ts";

test("hasExpandedFolders reports whether any notebook is open", () => {
  assert.equal(hasExpandedFolders(new Set()), false);
  assert.equal(hasExpandedFolders(new Set(["work"])), true);
  assert.equal(hasExpandedFolders(new Set(["work", "projects"])), true);
});

test("collapseAllFolders closes top-level and nested notebooks and keeps the input intact", () => {
  const open = new Set(["work", "projects", "old"]);
  const next = collapseAllFolders(open);
  assert.equal(next.size, 0);
  assert.notEqual(next, open);
  assert.deepEqual([...open], ["work", "projects", "old"]);
});
