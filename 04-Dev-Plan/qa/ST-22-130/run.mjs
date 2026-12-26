import assert from "node:assert/strict";
import { at, sample, list, right, feet } from "../ST-22-126/sample.mjs";
import { measure, velocity } from "../ST-22-113/metrics.mjs";

const levels = [64, 2048];
const taps = [0, 1, 2, 3];
const times = new Set(
  levels.flatMap((n) => [0, 1].flatMap((s) => taps.map((i) => at(s, i, n)))),
);
const frames = new Map();
assert.equal(list.length, 6995);

// ST126 restores the animation pose and updates world matrices before returning.
function capture(t) {
  const { old, trial } = sample(t, [
    { k: "trial", thigh: 0.2161, shin: 0.2139 },
  ]);
  const foot = feet[1].bone;
  const v = foot.position.clone();
  const xyz = new Float64Array(3 * list.length);
  list.forEach(({ m, i }, id) =>
    m
      .getVertexPosition(i, v)
      .applyMatrix4(m.matrixWorld)
      .toArray(xyz, id * 3),
  );
  const ankle = foot.getWorldPosition(v).toArray();
  const y = Math.min(...right.map((i) => 1000 * xyz[i * 3 + 1]));
  function clearance(y) {
    if (y >= 1) return 0;
    if (y > 0) return 0.6 * (1 - y * y * (3 - 2 * y));
    const d = 0.02 - y - 0.6;
    if (d <= -0.05) return 0.6;
    if (d >= 0.05) return 0.02 - y;
    return 0.6 + (d + 0.05) ** 2 / 0.2;
  }

  const lift = (old.ankle[1] - ankle[1]) * 1000;
  assert(Math.abs(lift - clearance(y)) < 0.001);
  return { old, trial, pre: { t, xyz, ankle }, y, lift };
}
for (const t of [...times].sort((a, b) => a - b)) frames.set(t, capture(t));

function jump(sides, inside, key) {
  const [start, end] = sides.map((side) => side.map((f) => f[key]));
  const norms = measure(start, end, inside, right).jumps;
  return list.map((_, id) => {
    const [a, b] = [start, end].map((side) =>
      velocity(
        side.map(({ t, xyz }) => ({
          t,
          ankle: xyz.subarray(3 * id, 3 * id + 3),
        })),
        inside,
      ),
    );
    const j = a.map((x, k) => 1000 * (x - b[k]));
    assert(Math.abs(Math.hypot(...j) - norms[id]) < 1e-6);
    return j;
  });
}
const results = [],
  heights = ["n,side,tap,minRightYmm,liftMm"];
for (const n of levels) {
  const sides = [0, 1].map((s) => taps.map((i) => frames.get(at(s, i, n))));
  sides.forEach((side, s) =>
    side.forEach(({ y, lift }, i) =>
      heights.push([n, s ? "end" : "start", i, y, lift].join(",")),
    ),
  );
  for (const mode of ["endpoint", "interior"]) {
    const inside = mode === "interior";
    const post = jump(sides, inside, "old"),
      pre = jump(sides, inside, "pre"),
      trial = jump(sides, inside, "trial");
    const cases = {};
    function evaluate(key, shift) {
      const ids = [];
      let peakShift = 0,
        maxIncrease = 0;
      post.forEach((j, id) => {
        const h = shift(id);
        peakShift = Math.max(peakShift, Math.hypot(...h));
        const shiftedNorm = (v) => Math.hypot(...v.map((x, k) => x + h[k]));
        const increase = shiftedNorm(trial[id]) - shiftedNorm(j);
        if (increase > 1e-6) ids.push(id);
        maxIncrease = Math.max(maxIncrease, increase);
      });
      cases[key] = { ids, maxIncrease, peakShift };
    }
    evaluate("post", () => [0, 0, 0]);
    evaluate("pre", (id) => pre[id].map((x, k) => x - post[id][k]));
    const sum = post.map((j) => j.slice());
    const coefficients = inside ? [0, -5, 8, -3] : [-3, 4, -1, 0];
    sides.forEach((side, s) => {
      const sideShift = post.map(() => [0, 0, 0]);
      const dt = side[1].old.t - side[0].old.t;
      side.forEach(({ old, pre }, i) => {
        const weight = ((s === 0 ? 1 : -1) * 1000 * coefficients[i]) / (2 * dt);
        evaluate((s ? "end" : "start") + i, (id) =>
          [0, 1, 2].map((k) => {
            const p = id * 3 + k;
            const h = weight * (pre.xyz[p] - old.xyz[p]);
            sum[id][k] += h;
            sideShift[id][k] += h;
            return h;
          }),
        );
      });
      evaluate(s ? "endAll" : "startAll", (id) => sideShift[id]);
    });
    const residual = Math.max(
      ...sum.map((v, id) => Math.hypot(...v.map((x, k) => x - pre[id][k]))),
    );
    assert(residual < 1e-6);
    results.push({ n, mode, residual, cases });
  }
}
console.log(
  process.argv.includes("--heights")
    ? heights.join("\n")
    : JSON.stringify(results),
);
