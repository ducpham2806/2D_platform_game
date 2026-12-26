import assert from "node:assert/strict";
import test from "node:test";
import { measure } from "../ST-22-140/velocity.mjs";
import { frames } from "./frames.mjs";

test("frame 1 includes the incoming velocity and frame 8 closes the window", () => {
  const points = Array.from({ length: 10 }, (_, i) => [0, i, 0]);
  points[0] = [-1, 1, 0];
  points[9] = [0, 8, 0];
  const rows = frames(points, 0.5);
  assert.deepEqual(
    rows.map((r) => r.frame),
    [1, 2, 3, 4, 5, 6, 7, 8],
  );
  assert.equal(rows[0].change, Math.SQRT2 * 2000);
  for (const row of rows.slice(1, 7)) {
    assert.equal(row.mm, 1000);
    assert.equal(row.change, 0);
  }
  assert.deepEqual(rows[7], { frame: 8, mm: 0, change: 2000 });
});

test("per-frame measurements reconstruct the ST140 summary exactly", () => {
  const points = Array.from({ length: 10 }, (_, i) => [
    Math.sin(i),
    i / 3,
    Math.cos(2 * i),
  ]);
  const rows = frames(points, 1 / 60);
  assert.deepEqual(
    {
      firstChange: rows[0].change,
      peakChange: Math.max(...rows.map((row) => row.change)),
      peakMm: Math.max(...rows.map((row) => row.mm)),
    },
    measure(points, 1 / 60),
  );
});

test("reject malformed windows, nonfinite samples and overflow", () => {
  const points = Array.from({ length: 10 }, () => [0, 0, 0]);
  assert.throws(() => frames(points, 0), RangeError);
  assert.throws(() => frames(points.slice(1), 1), TypeError);
  points[9][2] = NaN;
  assert.throws(() => frames(points, 1), TypeError);
  points[9][2] = Number.MAX_VALUE;
  assert.throws(() => frames(points, 1), RangeError);
});
