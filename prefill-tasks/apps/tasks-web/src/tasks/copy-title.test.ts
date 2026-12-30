import assert from "node:assert/strict";
import { test } from "node:test";
import { copyTaskTitle, taskCopyText } from "./copy-title.ts";

test("taskCopyText keeps the title unchanged and hides blank titles", () => {
  assert.equal(taskCopyText("Buy milk"), "Buy milk");
  assert.equal(taskCopyText("Call Ana about Q3"), "Call Ana about Q3");
  assert.equal(taskCopyText(""), null);
  assert.equal(taskCopyText("   \t"), null);
});

test("copyTaskTitle copies only the title and reports blocked access", async () => {
  let written = "";
  const ok = await copyTaskTitle("Buy milk", async (value) => {
    written = value;
  });
  assert.deepEqual(ok, { ok: true });
  assert.equal(written, "Buy milk");

  const blank = await copyTaskTitle("   ", async () => {
    throw new Error("should not write");
  });
  assert.deepEqual(blank, { ok: false, reason: "Nothing to copy" });

  const denied = await copyTaskTitle("Buy milk", async () => {
    throw new Error("NotAllowedError");
  });
  assert.deepEqual(denied, { ok: false, reason: "Copy failed" });
});
