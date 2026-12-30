import assert from "node:assert/strict";
import { test } from "node:test";
import { plainText } from "./docs-plain-text.ts";

test("plain text keeps headings, paragraph breaks and emoji without formatting marks", () => {
  const doc = {
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Launch plan 🚀" }] },
      {
        type: "paragraph",
        content: [
          { type: "text", text: "Ship " },
          { type: "text", text: "carefully", marks: [{ type: "bold" }] },
          { type: "text", text: " with " },
          { type: "text", text: "docs", marks: [{ type: "link", attrs: { href: "https://example.com" } }] },
          { type: "hardBreak" },
          { type: "text", text: "Second line ✅" },
        ],
      },
      { type: "paragraph", content: [{ type: "text", text: "Last paragraph." }] },
    ],
  };
  assert.equal(plainText(doc), "Launch plan 🚀\n\nShip carefully with docs\nSecond line ✅\n\nLast paragraph.");
});

test("plain text leaves out attachment and live sheet details", () => {
  const doc = {
    type: "doc",
    content: [
      { type: "paragraph", content: [{ type: "text", text: "Before" }] },
      { type: "attachment", attrs: { id: "file-123" } },
      { type: "sheetEmbed", attrs: { id: "sheet-9" } },
      { type: "paragraph", content: [{ type: "text", text: "After" }] },
    ],
  };
  assert.equal(plainText(doc), "Before\n\nAfter");
});

test("plain text keeps lists, tables and code readable", () => {
  const doc = {
    type: "doc",
    content: [
      { type: "bulletList", content: [
        { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "First" }] }] },
        { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Second" }] }] },
      ] },
      { type: "orderedList", content: [
        { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "One" }] }] },
        { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Two" }] }] },
      ] },
      { type: "table", content: [
        { type: "tableRow", content: [
          { type: "tableHeader", content: [{ type: "paragraph", content: [{ type: "text", text: "Channel" }] }] },
          { type: "tableHeader", content: [{ type: "paragraph", content: [{ type: "text", text: "Budget" }] }] },
        ] },
        { type: "tableRow", content: [
          { type: "tableCell", content: [{ type: "paragraph", content: [{ type: "text", text: "Content" }] }] },
          { type: "tableCell", content: [{ type: "paragraph", content: [{ type: "text", text: "1200" }] }] },
        ] },
      ] },
      { type: "codeBlock", content: [{ type: "text", text: "line one\nline two" }] },
    ],
  };
  assert.equal(plainText(doc), "- First\n- Second\n\n1. One\n2. Two\n\nChannel\tBudget\nContent\t1200\n\nline one\nline two");
});

test("plain text accepts a markdown body string", () => {
  assert.equal(plainText("  Hello\r\n\r\nworld\r\n"), "Hello\n\nworld");
  assert.equal(plainText(undefined), "");
});
