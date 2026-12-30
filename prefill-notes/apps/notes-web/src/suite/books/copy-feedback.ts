/** Copy text to the clipboard and return a short message for a polite live region. */
export type CopyResult = { ok: boolean; message: string };

export const COPIED_MESSAGE = "Copied";
export const COPY_FAILED_MESSAGE = "Couldn't copy. Check clipboard permissions and try again.";

/**
 * Await the clipboard write so a denied permission becomes a clear failure message
 * instead of an unhandled promise rejection. The writer can be replaced in tests.
 */
export async function copyText(
  text: string,
  write: (value: string) => Promise<void> = (value) => navigator.clipboard.writeText(value),
): Promise<CopyResult> {
  try {
    await write(text);
    return { ok: true, message: COPIED_MESSAGE };
  } catch {
    return { ok: false, message: COPY_FAILED_MESSAGE };
  }
}
