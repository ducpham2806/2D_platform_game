import assert from "node:assert/strict";
import test from "node:test";
import { summarize } from "./metrics.mjs";

const zero = {
  wraps: 0,
  peakStepPx: 0,
  peakWrapStepPx: 0,
  peakWrapChangePx: 0,
};

test("fewer than two samples yield zero metrics", () => {
  assert.deepEqual(summarize([]), zero);
  assert.deepEqual(summarize([{ time: 0, xy: [4, 8] }]), zero);
});

test("equal phase times count toward step distance without wrapping", () => {
  assert.deepEqual(
    summarize([
      { time: 0.1, xy: [0, 0] },
      { time: 0.1, xy: [-3, 4] },
      { time: 0.2, xy: [-4, 4] },
    ]),
    { ...zero, peakStepPx: 5 },
  );
});

test("direction reversal after a wrap changes the vector even at constant speed", () => {
  assert.deepEqual(
    summarize([
      { time: 0.9, xy: [0, 0] },
      { time: 0.1, xy: [3, 4] },
      { time: 0.3, xy: [0, 0] },
      { time: 0.9, xy: [12, 0] },
      { time: 0.1, xy: [12, 8] },
    ]),
    { wraps: 2, peakStepPx: 12, peakWrapStepPx: 8, peakWrapChangePx: 10 },
  );
});

test("a terminal wrap counts as a step without a following change", () => {
  assert.deepEqual(
    summarize([
      { time: 0.9, xy: [1, 1] },
      { time: 0, xy: [1, 7] },
    ]),
    { wraps: 1, peakStepPx: 6, peakWrapStepPx: 6, peakWrapChangePx: 0 },
  );
});
