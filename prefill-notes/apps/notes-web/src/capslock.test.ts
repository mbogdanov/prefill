import assert from "node:assert/strict";
import test from "node:test";
import { isCapsLockOn } from "./capslock.ts";

test("isCapsLockOn reads the CapsLock modifier", () => {
  assert.equal(isCapsLockOn({ getModifierState: (key) => key === "CapsLock" }), true);
  assert.equal(isCapsLockOn({ getModifierState: () => false }), false);
  assert.equal(isCapsLockOn({ getModifierState: (key) => key === "Shift" }), false);
});

test("isCapsLockOn is false when the keyboard reports nothing or throws", () => {
  assert.equal(isCapsLockOn({}), false);
  assert.equal(
    isCapsLockOn({
      getModifierState: () => {
        throw new Error("unsupported");
      },
    }),
    false,
  );
});
