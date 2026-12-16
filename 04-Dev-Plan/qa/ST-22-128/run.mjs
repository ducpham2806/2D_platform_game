import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { at, sample, list, right } from "../ST-22-126/sample.mjs";
import { measure } from "../ST-22-113/metrics.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const clusters = JSON.parse(read("../ST-22-127/sources.json"));
const ids = clusters.flatMap(({ dominant, vertices }) =>
  vertices.map(({ id, source }) => {
    const { m, i, dominant: bone } = list[id];
    assert.equal(bone, dominant);
    assert.equal(m.geometry.attributes._st88_source_vertex.getX(i), source);
    return id;
  }),
);
assert.equal(new Set(ids).size, 7);
const modes = ["endpoint", "interior"];
const original = { endpoint: new Set(), interior: new Set() };
for (const row of read("../ST-22-125/vertices.csv")
  .trim()
  .split(/\r?\n/)
  .slice(1)) {
  const [mode, id, bone] = row.split(",");
  assert.equal(list[+id].dominant, bone);
  original[mode].add(+id);
}
assert.equal(original.endpoint.size, 164);
assert.deepEqual(original.endpoint, original.interior);
assert.equal(list.length, 6995);

// ST126 uses k as a unique pose key. Use the center in basis points here.
const trials = Array.from({ length: 21 }, (_, i) => {
  const center = 2000 + 50 * i;
  return {
    k: center,
    b: center / 100,
    thigh: (center + 11) / 10000,
    shin: (center - 11) / 10000,
    rows: [],
  };
});
const levels = [64, 128, 256, 512, 1024, 2048];
const timesFor = (n, s) => [0, 1, 2, 3].map((i) => at(s, i, n));
const times = new Set(
  levels.flatMap((n) => [0, 1].flatMap((s) => timesFor(n, s))),
);
// LoopOnce stops at duration, so evaluate the last frame last.
const samples = new Map(
  [...times].sort((a, b) => a - b).map((t) => [t, sample(t, trials)]),
);
for (const n of levels) {
  const sides = [0, 1].map((s) => timesFor(n, s).map((t) => samples.get(t)));
  for (const mode of modes) {
    const jumps = (key) => {
      const [start, end] = sides.map((side) => side.map((frame) => frame[key]));
      return measure(start, end, mode === "interior", right).jumps;
    };
    const old = jumps("old");
    for (const trial of trials) {
      const diff = jumps(trial.k).map((v, i) => v - old[i]);
      assert(diff.length === 6995 && diff.every(Number.isFinite));
      const worse = diff.flatMap((x, i) => (x > 1e-6 ? [i] : []));
      const row = {
        n,
        mode,
        worse: worse.length,
        maxIncrease: Math.max(0, ...diff),
      };
      if (n === 2048) {
        row.newIds = worse.filter((i) => !original[mode].has(i));
        row.tracked = Object.fromEntries(ids.map((i) => [i, diff[i]]));
      }
      trial.rows.push(row);
    }
  }
}
console.log(
  JSON.stringify(
    trials.map(({ k, ...data }) => data),
    null,
    2,
  ),
);
