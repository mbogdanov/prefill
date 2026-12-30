export type CopyOutcome = { ok: true } | { ok: false; reason: string };

/** The title to copy, or null when the task has only a blank title. */
export function taskCopyText(title: string): string | null {
  return title.trim() ? title : null;
}

/** Copy a task title to the clipboard, returning a result instead of throwing when access is blocked. */
export async function copyTaskTitle(
  title: string,
  writeText?: (value: string) => Promise<void>,
): Promise<CopyOutcome> {
  const text = taskCopyText(title);
  if (text === null) {
    return { ok: false, reason: "Nothing to copy" };
  }
  const writer =
    writeText ??
    (typeof navigator !== "undefined" && typeof navigator.clipboard?.writeText === "function"
      ? (v: string) => navigator.clipboard.writeText(v)
      : null);
  if (!writer) {
    return { ok: false, reason: "Clipboard unavailable" };
  }
  try {
    await writer(text);
    return { ok: true };
  } catch {
    return { ok: false, reason: "Copy failed" };
  }
}
