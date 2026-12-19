import test from "node:test";
import assert from "node:assert/strict";
import { compare } from "./compare.mjs";

const sample = () => ({
  jump: { peakMm: 0, peakChange: 1 },
  whole: { peakMm: 2, peakChange: 3 },
});
const pass = {
  jumpWorse: false,
  wholeWorse: false,
  failed: false,
  resolved: false,
  added: false,
};

test("each peak must strictly exceed the live tolerance to add a failure", () => {
  for (const part of ["jump", "whole"]) {
    for (const key of ["peakMm", "peakChange"]) {
      const candidate = sample();
      candidate[part][key] += 0.001;
      assert.deepEqual(compare(sample(), sample(), candidate), pass);
      candidate[part][key] += 0.00001;
      assert.deepEqual(compare(sample(), sample(), candidate), {
        ...pass,
        [part + "Worse"]: true,
        failed: true,
        added: true,
      });
    }
  }
});

test("only a fully passing case resolves a keep failure", () => {
  const keep = sample();
  keep.whole.peakMm = 5;
  assert.deepEqual(compare(sample(), keep, sample()), {
    ...pass,
    resolved: true,
  });
  const candidate = sample();
  candidate.jump.peakChange = 2;
  const failure = { ...pass, jumpWorse: true, failed: true };
  assert.deepEqual(compare(sample(), keep, candidate), failure);
  candidate.whole.peakMm = 4;
  assert.deepEqual(compare(sample(), keep, candidate), {
    ...failure,
    wholeWorse: true,
  });
});

test("validate all inputs even after a failing peak", () => {
  for (const index of [0, 1, 2]) {
    for (const value of [-1, NaN, Infinity, "0", null, undefined]) {
      const args = [sample(), sample(), sample()];
      args[1].jump.peakMm = args[2].jump.peakMm = 1;
      args[index].whole.peakChange = value;
      assert.throws(() => compare(...args), TypeError);
    }
  }
  assert.throws(() => compare(sample(), {}, sample()), TypeError);
});
