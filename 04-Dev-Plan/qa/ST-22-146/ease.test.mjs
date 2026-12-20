import assert from "node:assert/strict";
import test from "node:test";
import { handoff } from "../ST-22-141/weights.mjs";
import { ease } from "./ease.mjs";

test("linear control reproduces ST141 exactly", () => {
  for (const run of [0, 0.123, 0.5, 1])
    for (let i = -1; i <= 8; i++)
      assert.deepEqual(ease(run, i / 60, 0), handoff(run, i / 60));
});

test("bounded, monotonic weights retain the outgoing ratio and endpoints", () => {
  for (const run of [0, 0.125, 0.8, 1])
    for (const c of [0, 0.25, 0.5, 0.75, 1]) {
      let prev = ease(run, -1, c);
      assert.deepEqual(prev, handoff(run, 0));
      for (let i = 0; i <= 100; i++) {
        const w = ease(run, i / 1000, c);
        for (const value of Object.values(w)) assert(value >= 0 && value <= 1);
        assert(
          w.target >= prev.target && w.run <= prev.run && w.idle <= prev.idle,
        );
        assert(Math.abs(w.run + w.idle + w.target - 1) < 1e-14);
        assert(Math.abs(w.run * (1 - run) - w.idle * run) < 1e-14);
        if (i >= 85) assert.equal(w.target, 1);
        prev = w;
      }
    }
});

test("midpoint and first frame follow the requested easing", () => {
  assert.equal(ease(0.5, 0.0425, 0.5).target, 0.375);
  const u = handoff(0.25, 1 / 60).target;
  assert(Math.abs(ease(0.25, 1 / 60, 1).target - u * u) < 1e-15);
});

test("reject invalid easing coefficients", () => {
  for (const c of [-0.1, 1.01, Infinity, NaN, null, "0"])
    assert.throws(() => ease(0.5, 0.01, c), RangeError);
});
