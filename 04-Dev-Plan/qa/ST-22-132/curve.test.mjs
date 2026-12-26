import assert from "node:assert/strict";
import { clearance } from "./sample.mjs";

function original(y) {
  if (y >= 1) return 0;
  if (y > 0) return 0.6 * (1 - y * y * (3 - 2 * y));
  const d = 0.02 - y - 0.6;
  if (d <= -0.05) return 0.6;
  if (d >= 0.05) return 0.02 - y;
  return 0.6 + (d + 0.05) ** 2 / 0.2;
}

let previous = Infinity;
for (let i = -10000; i <= 12000; i++) {
  const y = i / 10000;
  const value = clearance(y, 1);
  const baseline = original(y);
  assert.equal(clearance(y, 0), baseline);
  if (y > 0.75 && y < 1) {
    const x = 1 - y;
    const expected = baseline - 1.8 * x ** 2 * (1 - x / 0.25) ** 3;
    assert(Math.abs(value - expected) < 1e-13, `splice at y=${y}`);
  } else {
    assert.equal(value, baseline);
  }
  assert(value >= 0 && value <= previous, `monotonicity at y=${y}`);
  previous = value;
}

// One-sided second-order differences at both splice boundaries.
for (const [y, slope, curvature] of [
  [0.75, -0.675, 1.8],
  [1, 0, 0],
]) {
  for (const h of [-0.0001, 0.0001]) {
    const [a, b, c, d] = [0, 1, 2, 3].map((i) => clearance(y + i * h, 1));
    const first = (-3 * a + 4 * b - c) / (2 * h);
    const second = (2 * a - 5 * b + 4 * c - d) / (h * h);
    assert(Math.abs(first - slope) < 1e-6, `slope at y=${y}, h=${h}`);
    assert(Math.abs(second - curvature) < 5e-5, `curvature at y=${y}, h=${h}`);
  }
}

const end2 = 0.8086480537150935; // ST-22-130
assert(clearance(end2, 1) < original(end2));
assert.equal(clearance(end2, 0), original(end2));
