import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sample, at, right } from "../ST-22-126/sample.mjs";
import { measure } from "../ST-22-113/metrics.mjs";
import { cone } from "./cone.mjs";

const ref = JSON.parse(
  readFileSync(new URL("../ST-22-128/cycle.json", import.meta.url)),
).rows.filter((r) => r.b === 21.5);
const steps = [64, 128, 256, 512, 1024, 2048];
const eps = 1e-6;
const offsets = [-1, 0, 1]
  .flatMap((x) => [-1, 0, 1].map((y) => [x, y]))
  .filter(([x, y]) => x || y);
// Freeze the midpoint estimated in the first pass for direct replay.
const predicted = [-0.70999, -0.70421];
offsets.push(predicted);
const sizes = [0.01, 0.005]; // percentage points
const key = (h, x, y) => [h, x, y].join(",");
const trials = [
  { k: "center", thigh: 0.2161, shin: 0.2139 },
  ...sizes.flatMap((h) =>
    offsets.map(([x, y]) => ({
      k: key(h, x, y),
      thigh: 0.2161 + (x * h) / 100,
      shin: 0.2139 + (y * h) / 100,
    })),
  ),
];
const times = (n, side) => [0, 1, 2, 3].map((i) => at(side, i, n));
const probes = new Set(steps.flatMap((n) => [...times(n, 0), ...times(n, 1)]));
const frames = new Map(
  [...probes].sort((a, b) => a - b).map((t) => [t, sample(t, trials)]),
);
function probe(n, mode) {
  function jumps(k) {
    const [start, end] = [0, 1].map((s) =>
      times(n, s).map((t) => frames.get(t)[k]),
    );
    const a = measure(start, end, mode === "interior", right).jumps;
    assert(a.length === 6995 && a.every(Number.isFinite));
    return a;
  }
  const old = jumps("old");
  const diff = Object.fromEntries(
    trials.map(({ k }) => [k, jumps(k).map((v, i) => v - old[i])]),
  );
  const active = diff.center.flatMap((v, i) => (v > eps ? [i] : []));
  const control = ref.find((r) => r.n === n && r.mode === mode);
  assert.equal(active.length, control.worse);
  assert(Math.abs(Math.max(...diff.center) - control.maxIncrease) < eps);
  return { n, mode, active, diff };
}
const rows = steps.flatMap((n) =>
  ["endpoint", "interior"].map((mode) => probe(n, mode)),
);
function analyze(h) {
  const all = [];
  const perProbe = rows.map(({ n, mode, active, diff }) => {
    const slope = (i, x, y) =>
      (diff[key(h, x, y)][i] - diff[key(h, -x, -y)][i]) / (2 * h);
    const gradients = active.map((i) => [slope(i, 1, 0), slope(i, 0, 1)]);
    all.push(...gradients);
    return { n, mode, count: active.length, ...cone(gradients) };
  });
  const result = cone(all);
  assert(
    result.direction?.every((v, i) => Math.abs(v - predicted[i]) < 0.00001),
  );
  assert(all.every(([a, b]) => a * predicted[0] + b * predicted[1] < 0));
  const direct = offsets.map(([x, y]) => {
    let worse = 0,
      added = 0,
      improved = 0,
      minGain = Infinity,
      peak = 0,
      blocked = 0;
    for (const { diff } of rows) {
      const values = diff[key(h, x, y)];
      if (values.some((v) => v > eps)) blocked++;
      values.forEach((v, i) => {
        const base = diff.center[i];
        if (v > eps) {
          worse++;
          if (base <= eps) added++;
        }
        if (base > eps) {
          minGain = Math.min(minGain, base - v);
          if (v < base - eps) improved++;
        }
        peak = Math.max(peak, v);
      });
    }
    return { x, y, worse, added, improved, minGain, peak, blocked };
  });
  return { h, count: all.length, ...result, direct, perProbe };
}
console.log(JSON.stringify(sizes.map(analyze), null, 2));
