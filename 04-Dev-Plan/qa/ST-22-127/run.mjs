import assert from "node:assert/strict";
import { at, sample, list, right } from "../ST-22-126/sample.mjs";
import { measure } from "../ST-22-113/metrics.mjs";
import { readFileSync } from "node:fs";
const n = 2048;
const trials = [0, ...Array.from({ length: 16 }, (_, i) => 10 + i)].map(
  (k) => ({
    k,
    thigh: (2500 + k) / 10000,
    rows: [],
    shin: (2500 - k) / 10000,
  }),
);
const reference = JSON.parse(
  readFileSync(new URL("../ST-22-124/results.json", import.meta.url), "utf8"),
).rows.find((row) => row.n === n);
assert.equal(list.length, 6995);
// LoopOnce clamps playback at duration. Sample chronologically before reversing the end stencil.
const levels = [64, 128, 256, 512, 1024, 2048];
const timesFor = (level, side) => [0, 1, 2, 3].map((i) => at(side, i, level));
const times = new Set(
  levels.flatMap((level) => [0, 1].flatMap((s) => timesFor(level, s))),
);
const samples = new Map(
  [...times].sort((a, b) => a - b).map((t) => [t, sample(t, trials)]),
);
const stencil = (level) =>
  [0, 1].map((side) => timesFor(level, side).map((t) => samples.get(t)));
const frames = stencil(n);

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
  const expected =
    reference[inside ? "interior" : "endpoint"][key === 0 ? "relative25" : key];
  if (key === 0 || key === "old")
    for (const [name, value] of Object.entries(metrics))
      assert(Math.abs(value - expected[name]) < 1e-6, key + " " + name);
  const a = derivative(start, inside),
    b = derivative(end, inside);
  const points = list.map((_, id) => {
    const v = [0, 1, 2].map((i) => 1000 * (a(3 * id + i) - b(3 * id + i)));
    const norm = Math.hypot(...v);
    assert(Math.abs(norm - jumps[id]) < 1e-6);
    return { v, norm };
  });
  return { points, metrics };
}
const modes = ["endpoint", "interior"];
const baseline = { endpoint: new Map(), interior: new Map() };
const positive = (a, b) => a.reduce((sum, x, i) => sum + x * (b[i] - x), 0) > 0;
const csv = readFileSync(
  new URL("../ST-22-125/vertices.csv", import.meta.url),
  "utf8",
);
for (const line of csv.trim().split(/\r?\n/).slice(1)) {
  const [mode, id, bone, ...xyz] = line.split(",");
  assert.equal(list[+id].dominant, bone);
  baseline[mode].set(+id, xyz.map(Number));
}
const focus = new Set(
  [...baseline.endpoint.keys()].filter((id) =>
    modes.every((m) => {
      const v = baseline[m].get(id);
      return v && positive(v.slice(0, 3), v.slice(3));
    }),
  ),
);
assert.equal(focus.size, 153);
for (const mode of modes) {
  const inside = mode === "interior",
    referenceSet = baseline[mode];
  assert.equal(referenceSet.size, 164);
  const old = vectors("old", inside).points;
  for (const trial of trials) {
    const { points, metrics } = vectors(trial.k, inside);
    const result = {
      ...metrics,
      worse: 0,
      newWorse: 0,
      newVertices: [],
      maxIncrease: 0,
      positive: 0,
      groups: {},
    };
    points.forEach(({ v, norm }, id) => {
      const increase = norm - old[id].norm;
      if (trial.k === 0) {
        assert.equal(increase > 1e-6, referenceSet.has(id));
        if (referenceSet.has(id))
          assert.deepEqual([...old[id].v, ...v], referenceSet.get(id));
      }
      if (focus.has(id) && positive(old[id].v, v)) result.positive++;
      if (increase <= 1e-6) return;
      result.worse++;
      if (!referenceSet.has(id)) {
        result.newWorse++;
        result.newVertices.push({ id, bone: list[id].dominant, increase });
      }
      result.maxIncrease = Math.max(result.maxIncrease, increase);
      const bone = list[id].dominant;
      result.groups[bone] = (result.groups[bone] ?? 0) + 1;
    });
    trial[mode] = result;
  }
}
for (const level of levels) {
  const sides = stencil(level);
  for (const mode of modes) {
    const jumps = (key) => {
      const [start, end] = sides.map((side) => side.map((frame) => frame[key]));
      return measure(start, end, mode === "interior", right).jumps;
    };
    const old = jumps("old");
    for (const trial of trials) {
      const diff = jumps(trial.k).map((x, i) => x - old[i]);
      trial.rows.push({
        n: level,
        mode,
        worse: diff.filter((x) => x > 1e-6).length,
        maxIncrease: Math.max(0, ...diff),
      });
    }
  }
}
console.log(JSON.stringify(trials, null, 2));
