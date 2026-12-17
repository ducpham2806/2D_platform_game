import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  times,
  duration,
  feet,
  peakYErrorMm,
  peakLengthChangeMm,
  maxErrorMm,
  peakRetargetErrorMm,
  angles,
  at,
  sample,
  right,
} from "./sample.mjs";
import { measure } from "../ST-22-113/metrics.mjs";
const read = (name) =>
  JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const ref = read("../ST-22-124/results.json"),
  sweep = read("../ST-22-135/results.json");
const modes = ["endpoint", "interior"];
const widths = [4, 8, 16];
const trials = widths.flatMap((a) =>
  widths.map((b) => ({
    k: [a, b].join("-"),
    widths: [a, b],
    thigh: 0.2161,
    shin: 0.2139,
  })),
);
trials.push({
  ...sweep.find((r) => r.h === 10.24),
  k: "st135",
  widths: [8, 8],
});
const controls = new Map([
  ["8-8", sweep.find((r) => r.h === 0)],
  ["st135", trials.at(-1)],
]);
const probes = ref.rows.flatMap(({ n }) =>
  [0, 1].flatMap((s) => [0, 1, 2, 3].map((i) => at(s, i, n))),
);
const frames = new Map(probes.map((t) => [t, null]));
const grid = new Map();
for (let j = 0; j <= 4608; j++) {
  const k = Math.floor(j / 128);
  grid.set(
    j === 4608
      ? duration
      : times[k] + ((times[k + 1] - times[k]) * (j % 128)) / 128,
    j,
  );
}
assert.equal(grid.size, 4609);
const contact = () => ({ minYmm: Infinity, contacts: [[], []] });
function record(stats, f, j) {
  const a = f.xyz;
  for (let i = 1; i < a.length; i += 3)
    stats.minYmm = Math.min(stats.minYmm, a[i] * 1000);
  return feet.map(({ ids }, s) => {
    const on = ids.some((i) => a[3 * i + 1] <= 0.001);
    if (on) {
      const w = stats.contacts[s];
      if (w.at(-1)?.[1] === j - 1) w.at(-1)[1] = j;
      else w.push([j, j]);
    }
    return on;
  });
}
const geometry = {
  old: contact(),
  ...Object.fromEntries(
    trials.map(({ k }) => [k, { ...contact(), peakXZmm: 0 }]),
  ),
};
for (const t of [...new Set([...grid.keys(), ...probes])].sort(
  (a, b) => a - b,
)) {
  const poses = sample(t, trials);
  if (frames.has(t)) frames.set(t, poses);
  if (grid.has(t))
    for (const [key, f] of Object.entries(poses)) {
      const stats = geometry[key],
        old = poses.old;
      record(stats, f, grid.get(t));
      if (f === old) continue;
      for (const { ids } of feet)
        for (const i of ids) {
          const a = 3 * i;
          if (old.xyz[a + 1] > 0.001) continue;
          stats.peakXZmm = Math.max(
            stats.peakXZmm,
            1000 *
              Math.hypot(old.xyz[a] - f.xyz[a], old.xyz[a + 2] - f.xyz[a + 2]),
          );
        }
    }
}
assert.deepEqual(geometry.old, ref.original);
const rows = [];
for (const { n } of ref.rows)
  for (const mode of modes) {
    const get = (key) => {
      const [start, end] = [0, 1].map((s) =>
        [0, 1, 2, 3].map((i) => frames.get(at(s, i, n))[key]),
      );
      return measure(start, end, mode === "interior", right);
    };
    const { jumps: old, ankle: oldAnkle } = get("old");
    const control = get("8-8").jumps;
    for (const trial of trials) {
      const { jumps, ankle } = get(trial.k);
      const diff = jumps.map((v, i) => v - old[i]);
      const worse = diff.filter((x) => x > 1e-6).length,
        maxIncrease = Math.max(0, ...diff);
      assert(
        jumps.length === 6995 &&
          diff.every(Number.isFinite) &&
          Number.isFinite(ankle),
      );
      const expected = controls
        .get(trial.k)
        ?.rows.find((r) => r.n === n && r.mode === mode);
      if (controls.has(trial.k)) {
        assert(expected);
        assert(Math.abs(ankle - expected.ankle) < 1e-6);
        assert(Math.abs(oldAnkle - expected.oldAnkle) < 1e-6);
        assert.equal(worse, expected.worse);
        assert(Math.abs(maxIncrease - expected.maxIncrease) < 1e-6);
      }
      const added = diff.filter(
        (v, i) => v > 1e-6 && control[i] - old[i] <= 1e-6,
      ).length;
      const improved = diff.filter(
        (v, i) => control[i] - old[i] > 1e-6 && v < control[i] - old[i] - 1e-6,
      ).length;
      if (expected) {
        assert.equal(added, expected.added);
        assert.equal(improved, expected.improved);
      }
      rows.push({
        n,
        mode,
        k: trial.k,
        ankle,
        oldAnkle,
        worse,
        maxIncrease,
        added,
        improved,
      });
    }
  }
assert.deepEqual(
  geometry["8-8"],
  read("../ST-22-128/cycle.json").geometry["2150"],
);
const bounds = {
  target: maxErrorMm + peakRetargetErrorMm,
  length: Math.max(...peakLengthChangeMm),
  height: peakYErrorMm.relative25,
  angle: angles.relative25.post,
};
for (const { k } of trials) {
  assert.deepEqual(geometry[k].contacts, geometry.old.contacts);
  assert(geometry[k].minYmm >= 0);
}
assert(
  bounds.angle <= 1e-5 &&
    bounds.length <= 0.001 &&
    bounds.height <= 0.001 &&
    bounds.target <= 0.001,
);

assert.deepEqual(
  geometry.st135,
  read("../ST-22-135/cycle.json").geometry["10.24"],
);
console.log(JSON.stringify({ geometry, bounds, rows }, null, 2));
