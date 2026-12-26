import assert from "node:assert/strict";
import test from "node:test";
import { handoff } from "../ST-22-141/weights.mjs";
import { transfer } from "./transfer.mjs";

test("zero transfer reproduces the ST141 handoff exactly", () => {
  for (const t of [-1, 0, 1 / 60, 0.085, 1])
    assert.deepEqual(transfer(0.3, t, 0), handoff(0.3, t));
});

test("halfway through Jump, b=0.5 transfers one quarter of remaining Run", () => {
  assert.deepEqual(transfer(0.5, 0.0425, 0.5), {
    run: 0.1875,
    idle: 0.3125,
    target: 0.5,
  });
});

test("Run never rises and Jump timing and total weight stay fixed", () => {
  for (const initial of [0, 0.3, 1])
    for (const b of [0, 0.25, 0.5, 1]) {
      let last = initial;
      for (let frame = 0; frame <= 8; frame++) {
        const t = frame / 60;
        const { run, idle, target } = transfer(initial, t, b);
        assert.equal(target, handoff(initial, t).target);
        assert(run >= 0 && run <= last && idle >= 0);
        assert(Math.abs(run + idle + target - 1) < 1e-12);
        last = run;
      }
      assert.equal(last, 0);
    }
});

test("reject invalid transfer fractions", () => {
  for (const b of [-0.01, 1.01, NaN, Infinity, "0"])
    assert.throws(() => transfer(0.5, 0.02, b), RangeError);
});
