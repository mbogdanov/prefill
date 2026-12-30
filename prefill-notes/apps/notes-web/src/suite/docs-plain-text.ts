import type { JSONContent } from "@tiptap/react";

/** Nodes whose content is private attachment or live data, not document text. */
const SKIP = new Set(["attachment", "sheetEmbed", "docImage", "image", "pageBreak"]);

function inlineText(node: JSONContent): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  if (node.type === "tabStop") return "\t";
  if (node.type && SKIP.has(node.type)) return "";
  return (node.content ?? []).map(inlineText).join("");
}

function listText(node: JSONContent, depth: number, ordered: boolean): string {
  const indent = "  ".repeat(depth);
  return (node.content ?? [])
    .map((item, i) => {
      const marker = ordered ? `${i + 1}. ` : "- ";
      const parts = (item.content ?? []).map((c) => blockText(c, depth + 1)).filter((s) => s.length);
      if (!parts.length) return "";
      const [first, ...rest] = parts;
      const lines = first.split("\n");
      const out = `${indent}${marker}${lines[0]}`;
      const hanging = lines.slice(1).map((l) => `${indent}${" ".repeat(marker.length)}${l}`);
      return [out, ...hanging, ...rest].join("\n");
    })
    .filter((s) => s.length)
    .join("\n");
}

function tableText(node: JSONContent): string {
  return (node.content ?? [])
    .map((row) =>
      (row.content ?? [])
        .map((cell) => (cell.content ?? []).map((c) => blockText(c, 0)).filter((s) => s.length).join(" "))
        .join("\t"),
    )
    .filter((line) => line.replace(/\t/g, "").length)
    .join("\n");
}

function blockText(node: JSONContent, depth = 0): string {
  switch (node.type) {
    case "doc":
      return (node.content ?? [])
        .map((c) => blockText(c, depth))
        .filter((s) => s.length)
        .join("\n\n");
    case "paragraph":
    case "heading":
      return inlineText(node);
    case "codeBlock":
      return (node.content ?? []).map(inlineText).join("");
    case "blockquote":
      return (node.content ?? [])
        .map((c) => blockText(c, depth))
        .filter((s) => s.length)
        .join("\n");
    case "bulletList":
      return listText(node, depth, false);
    case "orderedList":
      return listText(node, depth, true);
    case "taskList":
      return (node.content ?? [])
        .map((item) => {
          const checked = Boolean(item.attrs?.checked);
          const body = (item.content ?? []).map((c) => blockText(c, depth)).filter((s) => s.length).join("\n");
          return body ? `- [${checked ? "x" : " "}] ${body}` : "";
        })
        .filter((s) => s.length)
        .join("\n");
    case "table":
      return tableText(node);
    default: {
      if (node.type && SKIP.has(node.type)) return "";
      if (!node.content?.length) return "";
      if (node.content.every((c) => c.type === "text" || c.type === "hardBreak" || c.type === "tabStop")) return inlineText(node);
      return node.content
        .map((c) => blockText(c, depth))
        .filter((s) => s.length)
        .join("\n\n");
    }
  }
}

/**
 * A document as plain text: headings and paragraphs on their own lines, text without
 * formatting codes, emoji kept, and attachment or live sheet details left out.
 */
export function plainText(doc: JSONContent | string | undefined | null): string {
  if (!doc) return "";
  const raw = typeof doc === "string" ? doc.replace(/\r\n?/g, "\n") : blockText(doc, 0);
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
