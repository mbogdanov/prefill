import assert from "node:assert/strict";
import test from "node:test";
import { COPIED_MESSAGE, COPY_FAILED_MESSAGE, copyText } from "./copy-feedback.ts";

test("copyText reports Copied after the clipboard write completes", async () => {
  const written: string[] = [];
  const result = await copyText("quote text", async (value) => {
    written.push(value);
  });
  assert.deepEqual(written, ["quote text"]);
  assert.deepEqual(result, { ok: true, message: COPIED_MESSAGE });
  assert.equal(result.message, "Copied");
});

test("copyText turns a rejected clipboard write into a clear failure message", async () => {
  const result = await copyText("quote text", async () => {
    throw new Error("NotAllowedError");
  });
  assert.equal(result.ok, false);
  assert.equal(result.message, COPY_FAILED_MESSAGE);
  assert.match(result.message, /Couldn't copy/);
});
