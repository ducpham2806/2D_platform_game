import assert from "node:assert/strict";
import { at, sample, list, right } from "../ST-22-126/sample.mjs";
import { measure, velocity } from "../ST-22-113/metrics.mjs";

const levels = [64, 2048];
assert.equal(list.length, 6995);
const taps = [0, 1, 2, 3];
const times = new Map();
for (const n of levels)
  for (const side of [0, 1])
    for (const i of taps) {
      const t = at(side, i, n);
      // Only the endpoints are shared. The envelope is zero there.
      if (times.has(t)) assert(i === 0 && times.get(t).i === 0);
      times.set(t, { side, i, n });
    }
const frames = new Map();
for (const t of [...times.keys()].sort((a, b) => a - b)) {
  const { side, i, n } = times.get(t);
  const distance = Math.abs(t - at(side, 0, n));
  const step = Math.abs(at(side, 1, 1) - at(side, 0, 1));
  const u = (8 * distance) / step;
  assert(Math.abs(u - (8 * i) / n) < 1e-8 && u < 1);
  const trials = levels.map((w) => {
    // Match the attenuation at this tap, leaving distance and signed dt unchanged.
    const scale = w === n ? 1 : ((1 - (8 * i) / w) / (1 - u)) ** 2;
    return { k: w, thigh: 0.2161 * scale, shin: 0.2139 * scale };
  });
  frames.set(t, sample(t, trials));
}
if (!process.argv.includes("--exchange")) {
  console.log("n,w,mode,id,bone,increase");
  for (const n of levels) {
    const sides = [0, 1].map((side) =>
      taps.map((i) => frames.get(at(side, i, n))),
    );
    for (const mode of ["endpoint", "interior"]) {
      const jumps = (key) => {
        const [start, end] = sides.map((side) =>
          side.map((frame) => frame[key]),
        );
        return measure(start, end, mode === "interior", right).jumps;
      };
      const old = jumps("old");
      for (const w of levels) {
        const trial = jumps(w);
        assert.equal(trial.length, list.length);
        trial.forEach((value, id) => {
          const increase = value - old[id];
          assert(Number.isFinite(increase));
          if (increase > 1e-6)
            console.log(
              [n, w, mode, id, list[id].dominant, increase].join(","),
            );
        });
      }
    }
  }
}
// Algebraic diagnostic only. Exchange baseline jumps and correction vectors
// between the two natural stencils without synthesizing any new poses.
function vectors(n, mode, key) {
  const sides = [0, 1].map((s) =>
    taps.map((i) => frames.get(at(s, i, n))[key]),
  );
  const norms = measure(...sides, mode === "interior", right).jumps;
  return list.map((_, id) => {
    const [a, b] = sides.map((side) =>
      velocity(
        side.map(({ t, xyz }) => ({
          t,
          ankle: xyz.subarray(3 * id, 3 * id + 3),
        })),
        mode === "interior",
      ),
    );
    const v = a.map((x, i) => 1000 * (x - b[i]));
    assert(Math.abs(Math.hypot(...v) - norms[id]) < 1e-6);
    return v;
  });
}
if (process.argv.includes("--exchange")) {
  for (const mode of ["endpoint", "interior"]) {
    const data = new Map(
      levels.map((n) => {
        const base = vectors(n, mode, "old");
        const delta = vectors(n, mode, n).map((v, id) =>
          v.map((x, j) => x - base[id][j]),
        );
        return [n, { base, delta }];
      }),
    );
    for (const [n, { base }] of data)
      for (const [m, { delta }] of data) {
        const worse = base.flatMap((v, id) =>
          Math.hypot(...v.map((x, j) => x + delta[id][j])) - Math.hypot(...v) >
          1e-6
            ? [id]
            : [],
        );
        console.log(JSON.stringify({ mode, base: n, delta: m, worse }));
      }
  }
}
