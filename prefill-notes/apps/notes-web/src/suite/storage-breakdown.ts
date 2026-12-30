export interface StorageItem {
  data: { driveTrash?: number };
}

/** Separate live and trashed item counts and byte totals for the storage dialog. */
export function summarizeStorage<T extends StorageItem>(
  items: readonly T[],
  bytes: (item: T) => number,
): { live: { count: number; bytes: number }; trash: { count: number; bytes: number } } {
  const out = { live: { count: 0, bytes: 0 }, trash: { count: 0, bytes: 0 } };
  for (const item of items) {
    const bucket = item.data.driveTrash ? out.trash : out.live;
    bucket.count++;
    const b = bytes(item);
    if (b > 0) bucket.bytes += b;
  }
  return out;
}
