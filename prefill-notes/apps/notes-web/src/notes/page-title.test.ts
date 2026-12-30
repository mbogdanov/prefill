import assert from "node:assert/strict";
import test from "node:test";
import { copyTitleText, sidebarPageTitle } from "./page-title.ts";

test("sidebarPageTitle keeps emoji titles and falls back to Untitled", () => {
  assert.equal(sidebarPageTitle("Project 🚀 notes"), "Project 🚀 notes");
  assert.equal(sidebarPageTitle(""), "Untitled");
  assert.equal(sidebarPageTitle(null), "Untitled");
  assert.equal(sidebarPageTitle(undefined), "Untitled");
});

test("copyTitleText copies the exact title and reports blocked access", async () => {
  let written = "";
  const ok = await copyTitleText("Project 🚀 notes", async (value) => {
    written = value;
  });
  assert.deepEqual(ok, { ok: true });
  assert.equal(written, "Project 🚀 notes");

  const denied = await copyTitleText("Untitled", async () => {
    throw new Error("NotAllowedError");
  });
  assert.deepEqual(denied, { ok: false, reason: "Copy failed" });
});
