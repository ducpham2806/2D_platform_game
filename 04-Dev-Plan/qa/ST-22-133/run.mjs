import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sample, at, right } from "../ST-22-126/sample.mjs";
import { measure } from "../ST-22-113/metrics.mjs";
import { jump, projection } from "./vector.mjs";

const ref = JSON.parse(
  readFileSync(new URL("../ST-22-128/cycle.json", import.meta.url)),
).rows.filter((r) => r.b === 21.5);
const steps = [64, 128, 256, 512, 1024, 2048];
const trials = [
  { k: "thigh", thigh: 0.2161, shin: 0 },
  { k: "shin", thigh: 0, shin: 0.2139 },
  { k: "both", thigh: 0.2161, shin: 0.2139 },
];
const times = (n, side) => [0, 1, 2, 3].map((i) => at(side, i, n));
const probes = new Set(steps.flatMap((n) => [...times(n, 0), ...times(n, 1)]));
const frames = new Map(
  [...probes].sort((a, b) => a - b).map((t) => [t, sample(t, trials)]),
);
const eps = 1e-6;
const norm = (v) => Math.hypot(...v);
const sub = (a, b) => a.map((x, i) => x - b[i]);
function analyze(n, mode) {
  const interior = mode === "interior";
  const poses = {};
  for (const key of ["old", "thigh", "shin", "both"]) {
    const [start, end] = [0, 1].map((s) =>
      times(n, s).map((t) => frames.get(t)[key]),
    );
    const { jumps } = measure(start, end, interior, right);
    assert.equal(jumps.length, 6995);
    poses[key] = { start, end, jumps };
  }
  const stats = {},
    increases = {};
  for (const { k } of trials) {
    const diff = sub(poses[k].jumps, poses.old.jumps);
    increases[k] = diff;
    stats[k] = {
      worse: diff.filter((x) => x > eps).length,
      maxIncrease: Math.max(0, ...diff),
    };
  }
  const control = ref.find((r) => r.n === n && r.mode === mode);
  assert.equal(stats.both.worse, control.worse);
  assert(Math.abs(stats.both.maxIncrease - control.maxIncrease) <= eps);
  const groups = { neither: 0, thighOnly: 0, shinOnly: 0, both: 0 };
  increases.both.forEach((x, i) => {
    if (x <= eps) return;
    const thigh = increases.thigh[i] > eps,
      shin = increases.shin[i] > eps;
    groups[
      thigh ? (shin ? "both" : "thighOnly") : shin ? "shinOnly" : "neither"
    ]++;
  });
  assert.equal(
    Object.values(groups).reduce((a, b) => a + b),
    stats.both.worse,
  );
  const id = increases.both.indexOf(stats.both.maxIncrease);
  assert(id >= 0);
  const vectors = {};
  for (const [k, { start, end, jumps }] of Object.entries(poses)) {
    vectors[k] = jump(start, end, interior, id);
    assert(Math.abs(norm(vectors[k]) - jumps[id]) < eps);
  }
  const peak = { id, baseline: norm(vectors.old) };
  const delta = {};
  for (const { k } of trials) {
    delta[k] = sub(vectors[k], vectors.old);
    peak[k] = {
      increase: increases[k][id],
      projection: projection(delta[k], vectors.old),
      magnitude: norm(delta[k]),
    };
  }
  peak.residual = norm(sub(sub(delta.both, delta.thigh), delta.shin));
  return { n, mode, stats, groups, peak };
}
console.log(
  JSON.stringify(
    steps.flatMap((n) =>
      ["endpoint", "interior"].map((mode) => analyze(n, mode)),
    ),
    null,
    2,
  ),
);
