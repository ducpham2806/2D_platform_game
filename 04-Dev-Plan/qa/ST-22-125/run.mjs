import assert from "node:assert/strict";
import { at, sample, list, right } from "./sample.mjs";
import { measure } from "../ST-22-113/metrics.mjs";
import { readFileSync } from "node:fs";
const n = 2048;
const reference = JSON.parse(
  readFileSync(new URL("../ST-22-124/results.json", import.meta.url), "utf8"),
).rows.find((row) => row.n === n);
assert.equal(list.length, 6995);
// LoopOnce clamps playback at duration. Sample chronologically before reversing the end stencil.
const frames = [
  [0, 1, 2, 3].map((i) => sample(at(0, i, n))),
  [3, 2, 1, 0].map((i) => sample(at(1, i, n))).reverse(),
];

// Signed dt handles the reverse traversal at clip end. Use displacements
// from the first sampled point to avoid cancellation of world positions.
function derivative(side, inside) {
  const i = inside ? 1 : 0;
  const [a, b, c] = side.slice(i);
  const dt = side[1].t - side[0].t;
  return (k) =>
    ((inside ? 8 : 4) * (b.xyz[k] - a.xyz[k]) -
      (inside ? 3 : 1) * (c.xyz[k] - a.xyz[k])) /
    (2 * dt);
}
function vectors(key, inside) {
  const [start, end] = frames.map((side) => side.map((f) => f[key]));
  const { jumps, ...metrics } = measure(start, end, inside, right);
  const expected = reference[inside ? "interior" : "endpoint"][key];
  for (const [name, value] of Object.entries(metrics))
    assert(Math.abs(value - expected[name]) < 1e-6, key + " " + name);
  const a = derivative(start, inside),
    b = derivative(end, inside);
  return list.map((_, id) => {
    const v = [0, 1, 2].map((i) => 1000 * (a(3 * id + i) - b(3 * id + i)));
    const norm = Math.hypot(...v);
    assert(Math.abs(norm - jumps[id]) < 1e-6);
    return { v, norm };
  });
}
console.log("mode,id,bone,ox,oy,oz,tx,ty,tz");
for (const mode of ["endpoint", "interior"]) {
  const inside = mode === "interior";
  const old = vectors("old", inside),
    trial = vectors("relative25", inside);
  list.forEach(({ dominant }, id) => {
    if (trial[id].norm - old[id].norm > 1e-6)
      console.log([mode, id, dominant, ...old[id].v, ...trial[id].v].join(","));
  });
}
