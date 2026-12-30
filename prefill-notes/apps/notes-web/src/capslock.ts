export type ModifierEvent = { getModifierState?: (key: string) => boolean };

/** True when a keyboard event reports that Caps Lock is on. */
export function isCapsLockOn(event: ModifierEvent): boolean {
  try {
    return typeof event.getModifierState === "function" && event.getModifierState("CapsLock") === true;
  } catch {
    return false;
  }
}
