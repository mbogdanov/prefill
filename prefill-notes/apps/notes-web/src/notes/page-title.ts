export type CopyOutcome = { ok: true } | { ok: false; reason: string };

/** The page title exactly as the sidebar shows it, including the Untitled fallback. */
export function sidebarPageTitle(title: string | null | undefined): string {
  return title || "Untitled";
}

/** Copy text to the clipboard, returning a result instead of throwing when access is blocked. */
export async function copyTitleText(
  text: string,
  writeText?: (value: string) => Promise<void>,
): Promise<CopyOutcome> {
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
