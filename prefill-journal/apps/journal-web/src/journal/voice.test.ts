import assert from "node:assert/strict";
import { test } from "node:test";
import { RecordingGuard } from "./voice.ts";

test("stop & attach keeps the voice note", () => {
  const guard = new RecordingGuard();
  guard.begin();
  guard.attach();
  assert.equal(guard.shouldAttach(), true);
});

test("closing the dialog or pressing Cancel discards the pending recording", () => {
  const guard = new RecordingGuard();
  guard.begin();
  guard.cancel();
  assert.equal(guard.shouldAttach(), false);
});

test("a new recording after a cancel attaches again", () => {
  const guard = new RecordingGuard();
  guard.begin();
  guard.cancel();
  assert.equal(guard.shouldAttach(), false);
  guard.begin();
  assert.equal(guard.shouldAttach(), true);
});
