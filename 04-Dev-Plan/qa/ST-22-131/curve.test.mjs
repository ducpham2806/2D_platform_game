import assert from "node:assert/strict";
import { clearance } from "./sample.mjs";

assert.equal(clearance(0, 1), 0.6);
assert.equal(clearance(1, 1), 0);
let previous = 0.6;
for (let i = 0; i <= 10000; i++) {
  const y = i / 10000;
  const value = clearance(y, 1);
  const expanded = 0.6 * (1 - 10 * y ** 3 + 15 * y ** 4 - 6 * y ** 5);
  assert(Math.abs(value - expanded) < 1e-13);
  assert(value >= 0 && value <= previous);
  assert.equal(clearance(y, 0), 0.6 * (1 - y * y * (3 - 2 * y)));
  previous = value;
}
// One-sided differences at the two boundaries converge to zero.
const h = 1e-5;
for (const y of [0, 1]) {
  for (const sign of [-1, 1]) {
    const a = clearance(y, 1),
      b = clearance(y + sign * h, 1),
      c = clearance(y + 2 * sign * h, 1);
    assert(Math.abs((b - a) / h) < 1e-8);
    assert(Math.abs((c - 2 * b + a) / (h * h)) < 0.0005);
  }
}
