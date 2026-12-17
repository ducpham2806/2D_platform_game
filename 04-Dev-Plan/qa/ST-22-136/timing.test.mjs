import assert from "node:assert/strict";
import test from "node:test";
import { at, duration, envelope } from "./sample.mjs";

for (const side of [0, 1]) {
  test("Only the local width affects side " + side, () => {
    const dist = side ? duration - at(side, 1, 32) : at(side, 1, 32);
    for (const divisor of [4, 8, 16]) {
      const widths = side ? [8, divisor] : [divisor, 8];
      const expected = dist * (1 - divisor / 32) ** 2;
      assert(Math.abs(envelope(at(side, 1, 32), widths) - expected) < 1e-14);
      assert.equal(envelope(at(side, 0, 32), widths), 0);
      assert.equal(envelope(at(side, 2, divisor), widths), 0);
      assert.equal(
        envelope(at(1 - side, 1, 32), widths),
        envelope(at(1 - side, 1, 32), [8, 8]),
      );
    }
  });
}
