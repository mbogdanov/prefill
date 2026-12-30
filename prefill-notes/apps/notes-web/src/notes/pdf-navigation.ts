import type { PdfMark } from "./files";

/** A draft may be empty while the reader edits; only commit a whole page number. */
export function pdfPageOnCommit(draft: string, numPages: number): number | null {
  if (!draft.trim()) return null;
  const page = Number(draft);
  if (!Number.isInteger(page)) return null;
  return Math.min(numPages, Math.max(1, page));
}

/** Zero-based pages that carry a bookmark, sorted, one entry per page. */
export function bookmarkPages(marks: PdfMark[]): number[] {
  const pages = new Set<number>();
  for (const m of marks) if (m.t === "bookmark") pages.add(m.page);
  return [...pages].sort((a, b) => a - b);
}

/** The bookmark on `page`, if any. */
export function bookmarkFor(marks: PdfMark[], page: number): PdfMark | undefined {
  return marks.find((m) => m.t === "bookmark" && m.page === page);
}

/** Add a bookmark on `page` when it has none, or remove it when present. */
export function toggleBookmark(marks: PdfMark[], page: number, id: string): PdfMark[] {
  const existing = bookmarkFor(marks, page);
  return existing ? marks.filter((m) => m !== existing) : [...marks, { id, t: "bookmark", page }];
}
