import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_TEMPLATE_NAME,
  canSaveAsTemplate,
  normalizeTemplateName,
  pageFromTemplate,
  sortTemplates,
  templateFromPage,
} from "./templates.ts";
import type { Entry, NoteTemplate } from "./types.ts";

const entry = (id: string, name: string, created: number): Entry<NoteTemplate> => ({
  id,
  version: 1,
  data: { type: "template", name, body: "body", created },
});

test("template names are trimmed, collapsed and get a fallback when blank", () => {
  assert.equal(normalizeTemplateName("  Client   meeting\nnotes  "), "Client meeting notes");
  assert.equal(normalizeTemplateName(""), DEFAULT_TEMPLATE_NAME);
  assert.equal(normalizeTemplateName("   \t\n "), DEFAULT_TEMPLATE_NAME);
});

test("only text notes with a body can be saved as templates", () => {
  assert.equal(canSaveAsTemplate({ body: "# Checklist\n- item" }), true);
  assert.equal(canSaveAsTemplate({ body: "   " }), false);
  assert.equal(canSaveAsTemplate({ body: "{}", kind: "canvas" }), false);
  assert.equal(canSaveAsTemplate({ body: "pdf", kind: "pdf" }), false);
});

test("saving a note copies its title and body into a template", () => {
  const page = { title: "  Weekly review ", body: "# Wins\n- one" };
  const template = templateFromPage(page, 42);
  assert.deepEqual(template, { type: "template", name: "Weekly review", body: "# Wins\n- one", created: 42 });
  page.body = "changed";
  assert.equal(template.body, "# Wins\n- one");
});

test("a page made from a template gets an independent copy of the template text", () => {
  const template: NoteTemplate = { type: "template", name: "Meeting notes", body: "## Agenda\n- ", created: 1 };
  const first = pageFromTemplate(template);
  const second = pageFromTemplate(template);
  assert.deepEqual(first, { title: "Meeting notes", body: "## Agenda\n- " });
  assert.equal(first.body, second.body);
  // Strings are immutable, so editing the new page never changes the template.
  assert.equal(template.body, "## Agenda\n- ");
});

test("user templates sort by name and keep creation order for equal names", () => {
  const sorted = sortTemplates([entry("c", "Zebra", 1), entry("b", "Alpha", 5), entry("a", "Alpha", 2)]);
  assert.deepEqual(
    sorted.map((t) => t.id),
    ["a", "b", "c"],
  );
});
