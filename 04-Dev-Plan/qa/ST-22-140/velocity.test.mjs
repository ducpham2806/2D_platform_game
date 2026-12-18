import test from "node:test";
import assert from "node:assert/strict";
import { measure } from "./velocity.mjs";

const line = Array.from({ length: 10 }, (_, i) => [i, 0, 0]);

test("constant velocity measures one step, not cumulative distance", () => {
  assert.deepEqual(measure(line, 0.5), {
    firstChange: 0,
    peakChange: 0,
    peakMm: 1000,
  });
});

test("equal speed reversal changes velocity on release", () => {
  const points = line.map(([i]) => [
    0,
    3 * Math.abs(i - 1),
    4 * Math.abs(i - 1),
  ]);
  assert.deepEqual(measure(points, 0.5), {
    firstChange: 20000,
    peakChange: 20000,
    peakMm: 5000,
  });
});

test("pre-release motion contributes only to velocity change", () => {
  const points = [[10, 0, 0], ...Array(9).fill([0, 0, 0])];
  assert.deepEqual(measure(points, 1), {
    firstChange: 10000,
    peakChange: 10000,
    peakMm: 0,
  });
});

test("eighth step compares against seventh and can set both peaks", () => {
  const points = [...line.slice(0, 9), [8, 2, 2]];
  const result = measure(points, 1);
  assert.equal(result.firstChange, 0);
  assert.equal(result.peakChange, 3000);
  assert.ok(Math.abs(result.peakMm - Math.sqrt(8) * 1000) < 1e-9);
});

test("rejects invalid intervals, missing samples and malformed coordinates", () => {
  for (const dt of [0, -1, NaN, Infinity, "1"])
    assert.throws(() => measure(line, dt), RangeError);
  for (const points of [null, line.slice(1), [...line, line[0]], Array(10)]) {
    assert.throws(() => measure(points, 1), TypeError);
  }
  for (const point of [
    null,
    [1, 2],
    [1, 2, 3, 4],
    Array(3),
    [1, Infinity, 0],
    [NaN, 1, 0],
    [1, 2, "3"],
  ]) {
    assert.throws(() => measure([...line.slice(1), point], 1), TypeError);
  }
});
