import type { Segment } from "./model";

export type BookHit = { page: number; text: string; segment: Segment };
export const MAX_BOOK_HITS = 200;

export async function findPages(
  query: string,
  total: number,
  readPage: (page: number) => string | Promise<string>,
  cancelled: () => boolean,
  progress: (rows: BookHit[]) => void,
) {
  const rows: BookHit[] = [];
  const needle = query.toLowerCase();
  if (!needle) return { rows, skipped: 0 };
  let skipped = 0;
  for (let page = 0; page < total && !cancelled(); page++) {
    let text = "";
    try {
      text = await readPage(page);
    } catch {
      skipped++;
    }
    const lower = text.toLowerCase();
    let from = 0;
    while (rows.length < MAX_BOOK_HITS) {
      const at = lower.indexOf(needle, from);
      if (at < 0) break;
      rows.push({
        page,
        text: text.slice(Math.max(0, at - 45), at + query.length + 70),
        segment: { page, start: at, end: at + query.length, quote: text.slice(at, at + query.length) },
      });
      from = at + Math.max(1, needle.length);
    }
    if (rows.length >= MAX_BOOK_HITS) break;
    if (page % 10 === 0 && !cancelled()) {
      progress([...rows]);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
  return { rows, skipped };
}
