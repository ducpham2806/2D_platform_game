import assert from "node:assert/strict";
import test from "node:test";
import { Vector3 } from "../../../game/node_modules/three/build/three.module.js";
import { peaks } from "./metrics.mjs";

test("incoming motion only contributes to the first velocity change", () => {
  const points = Array.from({ length: 10 }, (_, i) => new Vector3(i ? i : -3));
  const copy = points.map((p) => p.clone());
  assert.deepEqual(peaks(points, 0.5), {
    mm: 1000,
    dv: 6000,
    mmStep: 1,
    dvStep: 1,
  });
  assert.deepEqual(points, copy);
});

test("equal speeds with a turn on the final step change vector velocity", () => {
  const points = Array.from({ length: 9 }, (_, i) => new Vector3(0, i, 0));
  points.push(new Vector3(0, 8, 1));
  assert.deepEqual(peaks(points, 0.25), {
    mm: 1000,
    dv: Math.sqrt(2) * 4000,
    mmStep: 1,
    dvStep: 8,
  });
});

test("last step can set displacement peak independently of an earlier reversal", () => {
  const points = [0, 2, 4, 2, 0, 0, 0, 0, 0, 3].map((x) => new Vector3(x));
  assert.deepEqual(peaks(points, 1), {
    mm: 3000,
    dv: 4000,
    mmStep: 8,
    dvStep: 2,
  });
});

test("stationary ties select step one and invalid windows fail", () => {
  const points = Array(10).fill(new Vector3());
  assert.deepEqual(peaks(points, 1 / 60), {
    mm: 0,
    dv: 0,
    mmStep: 1,
    dvStep: 1,
  });
  assert.throws(() => peaks(points.slice(1), 1));
  assert.throws(() => peaks([...points, new Vector3()], 1));
  assert.throws(() => peaks(points, 0));
  assert.throws(() => peaks(points.with(0, new Vector3(NaN)), 1));
});
