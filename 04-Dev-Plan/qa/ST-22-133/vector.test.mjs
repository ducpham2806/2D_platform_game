import assert from "node:assert/strict";
import test from "node:test";
import { jump, projection } from "./vector.mjs";

function frame(t) {
  return { t, xyz: [0, 0, 0, t + t * t, 3 * t - 2 * t * t, 2 - t] };
}

for (const interior of [false, true]) {
  test(`quadratic velocity jump with negative end dt, interior=${interior}`, () => {
    const start = [0, 0.25, 0.5, 0.75].map(frame);
    const end = [1, 0.75, 0.5, 0.25].map(frame);
    if (interior) {
      start[0].xyz.fill(NaN);
      end[0].xyz.fill(NaN);
    }
    // v(0) = (1, 3, -1), v(1) = (3, -1, -1) in m/s.
    assert.deepEqual(jump(start, end, interior, 1), [-2000, 4000, 0]);
  });
}

test("projection preserves sign and normalizes the base", () => {
  assert.equal(projection([8, 0, -6], [0, 3, 4]), -4.8);
  assert.equal(projection([8, 0, -6], [0, -6, -8]), 4.8);
  assert.equal(projection([8, 0, -6], [0, 0, 0]), null);
});
