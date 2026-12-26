import assert from "node:assert/strict";
import test from "node:test";
import { measure } from "../ST-22-140/velocity.mjs";
import { velocity, delta } from "./velocity.mjs";

const zero = [0, 0, 0];

test("signed velocities convert metres to mm/s and preserve reversals", () => {
  assert.deepEqual(velocity([zero, [0, 3, -4], zero], 0.5), {
    incoming: [0, 6000, -8000],
    outgoing: [0, -6000, 8000],
    change: 20000,
  });
});

test("swapping a single vector compares directions rather than speeds", () => {
  const a = velocity([zero, [1, 0, 0], [2, 0, 0]], 1);
  const b = velocity([zero, zero, [0, 1, 0]], 1);
  assert.equal(a.change, 0);
  assert.equal(delta(b.incoming, a.outgoing), 1000);
  assert.equal(delta(a.incoming, b.outgoing), Math.hypot(1000, 1000));
});

test("agrees with ST140 firstChange to floating point precision", () => {
  const p = [
    [1.1, -0.9, 0.5],
    [1.2, 0.1, 0.4],
    [1.3, 0.2, -0.3],
  ];
  const dt = 1 / 60;
  const ref = measure([...p, ...Array(7).fill(p[2])], dt);
  assert(Math.abs(velocity(p, dt).change - ref.firstChange) < 1e-9);
});

test("rejects invalid sampling and malformed or sparse triples", () => {
  for (const dt of [0, -1, NaN, Infinity, "1"])
    assert.throws(() => velocity([zero, zero, zero], dt), RangeError);
  for (const bad of [
    null,
    [],
    [1, 2],
    [1, , 3],
    [1, 2, NaN],
    [1, 2, Infinity],
    [1, 2, 3, 4],
  ]) {
    assert.throws(() => velocity([zero, bad, zero], 1), TypeError);
    assert.throws(() => delta(bad, zero), TypeError);
    assert.throws(() => delta(zero, bad), TypeError);
  }
  assert.throws(() => velocity([zero, zero], 1), TypeError);
});

test("rejects non-finite results from finite inputs", () => {
  const big = Number.MAX_VALUE;
  assert.throws(() => velocity([zero, [big, 0, 0], zero], 1), RangeError);
  assert.throws(() => delta([big, 0, 0], [-big, 0, 0]), RangeError);
});
