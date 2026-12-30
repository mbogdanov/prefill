import assert from "node:assert/strict";
import { test } from "node:test";
import { bulkZipNote, zipEntryNames, zipSelectedFiles } from "./bulk-zip.ts";

const bytesOf = (text: string) => new TextEncoder().encode(text);

test("zip entry names are safe and keep both copies when names match", () => {
  assert.deepEqual(zipEntryNames(["report.pdf", "report.pdf"]), ["report.pdf", "report (2).pdf"]);
  assert.deepEqual(zipEntryNames(["Report.pdf", "report.pdf", "REPORT.PDF"]), ["Report.pdf", "report (2).pdf", "REPORT (3).PDF"]);
  assert.deepEqual(zipEntryNames(["a/b\\c:d.txt", "   "]), ["a b c d.txt", "file"]);
  assert.deepEqual(zipEntryNames(["notes (2).pdf", "notes.pdf"]), ["notes (2).pdf", "notes.pdf"]);
});

test("selected files are packed into one zip and read failures are counted", async () => {
  const files = [
    { name: "one.txt", load: async () => bytesOf("first file") },
    { name: "one.txt", load: async () => bytesOf("second file") },
    { name: "broken.txt", load: async () => { throw new Error("missing"); } },
    { name: "last.txt", load: async () => bytesOf("third file") },
  ];
  const result = await zipSelectedFiles(files, new Date(2026, 11, 30, 12));
  assert.equal(result.included, 3);
  assert.equal(result.failed, 1);
  assert.ok(result.blob);
  assert.equal(result.blob.type, "application/zip");
  const raw = new TextDecoder("latin1").decode(new Uint8Array(await result.blob.arrayBuffer()));
  // entry names and stored contents are in the archive; the failed file is not
  for (const text of ["one.txt", "one (2).txt", "last.txt", "first file", "second file", "third file"]) assert.ok(raw.includes(text), text);
  assert.ok(!raw.includes("broken.txt"));
  // a zip starts with its first local file header
  assert.equal(raw.slice(0, 4), "PK\x03\x04");
});

test("nothing downloadable leaves no empty zip", async () => {
  const result = await zipSelectedFiles([{ name: "gone.txt", load: async () => { throw new Error("missing"); } }]);
  assert.equal(result.included, 0);
  assert.equal(result.failed, 1);
  assert.equal(result.blob, null);
});

test("the summary says what was included and left out", () => {
  assert.equal(bulkZipNote(3, 0), "Downloaded 3 files as one ZIP.");
  assert.equal(bulkZipNote(1, 0), "Downloaded 1 file as one ZIP.");
  assert.equal(bulkZipNote(2, 1), "Downloaded 2 files as one ZIP. 1 file couldn't be included and was left out.");
  assert.equal(bulkZipNote(3, 2), "Downloaded 3 files as one ZIP. 2 files couldn't be included and were left out.");
  assert.equal(bulkZipNote(0, 2), "None of the 2 files could be downloaded.");
});
