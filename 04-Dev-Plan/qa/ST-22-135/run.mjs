import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sample, at, right } from "../ST-22-126/sample.mjs";
import { measure } from "../ST-22-113/metrics.mjs";
const ref = JSON.parse(
  readFileSync(new URL("../ST-22-128/cycle.json", import.meta.url)),
).rows.filter((r) => r.b === 21.5);
assert.equal(ref.length, 12);
const eps = 1e-6;
const trials = [0, ...Array.from({ length: 12 }, (_, i) => 0.01 * 2 ** i)].map(
  (h) => ({
    h,
    k: String(h),
    thigh: 0.2161 - (0.70999 * h) / 100,
    shin: 0.2139 - (0.70421 * h) / 100,
    rows: [],
  }),
);
const times = (n, s) => [0, 1, 2, 3].map((i) => at(s, i, n));
const probes = new Set(
  ref.flatMap(({ n }) => [...times(n, 0), ...times(n, 1)]),
);
const frames = new Map(
  [...probes].sort((a, b) => a - b).map((t) => [t, sample(t, trials)]),
);
for (const { n, mode, worse, maxIncrease } of ref) {
  function get(k) {
    const [start, end] = [0, 1].map((s) =>
      times(n, s).map((t) => frames.get(t)[k]),
    );
    const result = measure(start, end, mode === "interior", right);
    assert(
      result.jumps.length === 6995 &&
        result.jumps.every(Number.isFinite) &&
        Number.isFinite(result.ankle),
    );
    return result;
  }
  const old = get("old");
  const base = get("0").jumps.map((v, i) => v - old.jumps[i]);
  assert.equal(base.filter((v) => v > eps).length, worse);
  assert(Math.abs(Math.max(...base) - maxIncrease) < eps);
  for (const trial of trials) {
    const { jumps, ankle } = get(trial.k);
    const diff = jumps.map((v, i) => v - old.jumps[i]);
    trial.rows.push({
      n,
      mode,
      worse: diff.filter((v) => v > eps).length,
      added: diff.filter((v, i) => v > eps && base[i] <= eps).length,
      improved: diff.filter((v, i) => base[i] > eps && v < base[i] - eps)
        .length,
      maxIncrease: Math.max(0, ...diff),
      ankle,
      oldAnkle: old.ankle,
    });
  }
}
console.log(JSON.stringify(trials, null, 2));
