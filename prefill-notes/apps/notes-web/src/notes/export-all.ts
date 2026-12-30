import { exportLinks } from "./links.ts";

/** Markdown block for one page inside the combined "Export everything" file. */
export function pageMarkdown(
  page: { title?: string; kind?: string; body: string },
  depth: number,
  exportedText = "",
): string {
  const h = "#".repeat(Math.min(depth + 1, 6));
  const title = page.title || "Untitled";
  if (page.kind === "canvas") return `${h} ${title}\n\n(drawing)\n`;
  if (page.kind === "pdf") {
    const body = exportedText.replace(/^# [^\n]*\n\n/, "");
    return `${h} ${title}\n\n${body}\n`;
  }
  return `${h} ${title}\n\n${exportLinks(page.body)}\n`;
}
