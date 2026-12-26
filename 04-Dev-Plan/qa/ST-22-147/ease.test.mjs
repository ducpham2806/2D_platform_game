import test from "node:test";
import assert from "node:assert/strict";
import { handoff } from "../ST-22-141/weights.mjs";
import { ease } from "./ease.mjs";

const duration = 0.085;
const factors = [0, 0.25, 0.5, 0.75, 1];

test("zero coefficient and first half match linear handoff exactly", () => {
  for (const t of [-1, 0, 1 / 60, 2 / 60, duration / 2, 0.06, duration, 1]) {
    for (const c of factors) {
      if (c === 0 || t <= duration / 2 || t >= duration)
        assert.deepEqual(ease(0.34, t, c), handoff(0.34, t));
    }
  }
});

test("monotone normalized weights preserve outgoing ratio", () => {
  for (const c of factors) {
    for (const r of [0, 0.34, 1]) {
      let previous = 0;
      for (let i = 0; i <= 1000; i++) {
        const { target, run, idle } = ease(r, duration * (i / 1000), c);
        assert(target >= previous && target <= 1);
        assert(run >= 0 && idle >= 0);
        assert(Math.abs(run + idle + target - 1) < 1e-12);
        assert(Math.abs(run - (run + idle) * r) < 1e-12);
        previous = target;
      }
      assert.equal(previous, 1);
    }
  }
});

test("late lift and final slope follow coefficient", () => {
  for (const c of factors) {
    const nearEnd = ease(0.6, duration * (1 - 1e-6), c).target;
    assert(Math.abs((1 - nearEnd) / 1e-6 - (1 - c)) < 5e-6);
    const lifted = ease(0.6, duration * 0.75, c).target;
    assert(Math.abs(lifted - (0.75 + c / 16)) < 1e-12);
  }
});

test("reject invalid coefficients", () => {
  for (const c of [-0.01, 1.01, NaN, Infinity, "0", null, undefined])
    assert.throws(() => ease(0.4, 0, c), RangeError);
});
