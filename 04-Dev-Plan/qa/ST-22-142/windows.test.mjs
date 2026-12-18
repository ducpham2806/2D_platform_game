import test from "node:test";
import assert from "node:assert/strict";
import { windows } from "./windows.mjs";

const origin = [0, 0, 0];

test("one Idle frame supplies the incoming velocity for Jump", () => {
  const points = [
    [10, 0, 0],
    origin,
    [0, 3, 4],
    ...Array(7).fill(origin),
    [0, 0, 6],
  ];
  const { release, jump, whole } = windows(points, 0.5, 1);
  const stop = Math.hypot(10, 3, 4) * 2000;
  assert.deepEqual(release, {
    firstChange: stop,
    peakChange: stop,
    peakMm: 5000,
  });
  assert.deepEqual(jump, {
    firstChange: 20000,
    peakChange: 20000,
    peakMm: 6000,
  });
  assert.deepEqual(whole, { peakChange: stop, peakMm: 6000 });
});

test("six Idle frames keep the eighth release step and the last Jump step", () => {
  const points = [
    ...Array(9).fill(origin),
    ...Array(6).fill([0, 7, 0]),
    [0, 7, 9],
  ];
  const { release, jump, whole } = windows(points, 1, 6);
  assert.deepEqual(release, { firstChange: 0, peakChange: 7000, peakMm: 7000 });
  assert.deepEqual(jump, { firstChange: 0, peakChange: 9000, peakMm: 9000 });
  assert.deepEqual(whole, { peakChange: 9000, peakMm: 9000 });
});

test("Idle movement can set both whole peaks before Jump", () => {
  const points = [origin, origin, [8, 0, 0], ...Array(11).fill(origin)];
  const { jump, whole } = windows(points, 1, 4);
  assert.deepEqual(jump, { firstChange: 0, peakChange: 0, peakMm: 0 });
  assert.deepEqual(whole, { peakChange: 16000, peakMm: 8000 });
});

test("reject invalid gaps, sample counts, intervals and final coordinates", () => {
  const points = Array(11).fill(origin);
  for (const gap of [0, 7, 1.5, "1", NaN]) {
    assert.throws(() => windows(points, 1, gap), RangeError);
  }
  assert.throws(() => windows(points, 1, 2), TypeError);
  assert.throws(() => windows([...points, origin], 1, 1), TypeError);
  assert.throws(() => windows(points, 0, 1), RangeError);
  points[10] = [0, 0, Infinity];
  assert.throws(() => windows(points, 1, 1), TypeError);
});
