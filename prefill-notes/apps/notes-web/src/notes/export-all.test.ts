import assert from "node:assert/strict";
import { test } from "node:test";
import { pageMarkdown } from "./export-all.ts";

const id = "12345678-1234-1234-1234-123456789abc";

test("text pages strip internal link ids and file embeds", () => {
  const out = pageMarkdown({ title: "Plan", body: `See [[${id}|Roadmap]] and\n::file[${id}]\nend` }, 0);
  assert.equal(out, "# Plan\n\nSee [[Roadmap]] and\n(attached file)\nend\n");
});

test("PDF pages do not duplicate the top-level heading", () => {
  const exported = "# My PDF\n\nHighlights and notes\n\n- p. 2: \"quote\"\n";
  const out = pageMarkdown({ title: "My PDF", kind: "pdf", body: "" }, 1, exported);
  assert.equal(out, "## My PDF\n\nHighlights and notes\n\n- p. 2: \"quote\"\n\n");
  assert.equal(out.split("# My PDF").length, 2);
});

test("nested folders shift heading depth and cap at six", () => {
  assert.equal(pageMarkdown({ title: "Deep", body: "Hi" }, 3), "#### Deep\n\nHi\n");
  assert.equal(pageMarkdown({ title: "Cap", body: "Hi" }, 9), "###### Cap\n\nHi\n");
  assert.equal(pageMarkdown({ kind: "canvas", body: "" }, 1), "## Untitled\n\n(drawing)\n");
});
