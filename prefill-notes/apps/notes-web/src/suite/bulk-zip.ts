import { safeName, unique, zipWriter } from "../download.ts";

/** One selected file to put in the bulk ZIP. `load` reads its bytes; the original is never changed. */
export type ZipFile = { name: string; load: () => Promise<Uint8Array> };

/** Entry names for a bulk ZIP: safe on every system, and both kept when two files share a name. */
export function zipEntryNames(names: readonly string[]): string[] {
  const taken = new Set<string>();
  return names.map((name) => unique(safeName(name || "file"), taken));
}

/** Pack the selected files into one ZIP. A file that can't be read is counted and left out. */
export async function zipSelectedFiles(
  files: readonly ZipFile[],
  now = new Date(),
): Promise<{ blob: Blob | null; included: number; failed: number }> {
  const names = zipEntryNames(files.map((f) => f.name));
  const zip = zipWriter();
  let included = 0;
  let failed = 0;
  for (let i = 0; i < files.length; i++) {
    let data: Uint8Array;
    try {
      data = await files[i].load();
    } catch {
      failed++;
      continue;
    }
    zip.add(names[i], data, now);
    included++;
  }
  return { blob: included ? zip.finish() : null, included, failed };
}

/** One line on how a bulk ZIP download went. */
export function bulkZipNote(included: number, failed: number): string {
  const count = (n: number) => `${n} file${n === 1 ? "" : "s"}`;
  if (!included) return `None of the ${count(failed)} could be downloaded.`;
  return `Downloaded ${count(included)} as one ZIP.${failed ? ` ${count(failed)} couldn't be included and ${failed === 1 ? "was" : "were"} left out.` : ""}`;
}
