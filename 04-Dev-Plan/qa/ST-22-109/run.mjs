import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  AnimationMixer,
  LoopOnce,
  Vector3,
  Quaternion,
  REVISION,
  InterpolateLinear,
} from "../../../game/node_modules/three/build/three.module.js";
import { GLTFLoader } from "../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "../../../game/node_modules/three/examples/jsm/utils/SkeletonUtils.js";

const qa = new URL("../", import.meta.url);
const assets = new URL("../../05-Assets/prototype-3d/review/kai-unit-k/", qa);
const json = (url) => JSON.parse(readFileSync(url, "utf8"));
const sha = (b) => createHash("sha256").update(b).digest("hex");
const profile = json(new URL("pose-thigh-study/draft-profile.json", assets));
async function load(path, hash) {
  const b = readFileSync(new URL(path, assets));
  assert.equal(sha(b), hash);
  const { scene, animations } = await new GLTFLoader().parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.length),
    "",
  );
  const clips = new Map(animations.map((c) => [c.name, c]));
  assert.equal(animations.length, 11);
  assert.equal(clips.size, 11);
  assert.deepEqual(
    Object.fromEntries(animations.map((c) => [c.name, c.duration])),
    profile.clips,
  );
  return { scene, clips, hash };
}

const draft = await load(
  "pose-thigh-study/Unit-K-Pose-Thigh-draft.glb",
  "aa68df68e2269f8790767116ae1cfdee1645e548798c3c5a4f64633fa5bd572d",
);
assert.equal(REVISION, "170");
const run = draft.clips.get("Run");
const report = readFileSync(new URL("ST-22-107/results.json", qa));
assert.equal(
  sha(report),
  "e689841bf41333f02e3633cdb08f5e10f4dc0116dd607e4b86deced587c3e104",
);
const { source, combined, eligibleForReview } = JSON.parse(report);
assert.equal(source, draft.hash);
assert(eligibleForReview);
const trial = run.clone();
const values = combined.values;
assert.deepEqual(Object.keys(values), ["ThighR", "ShinR", "FootR"]);
const times = run.tracks.find((t) => t.name === "ShinR.quaternion").times;
for (const [name, q] of Object.entries(values)) {
  const track = trial.tracks.find((t) => t.name === name + ".quaternion");
  assert.deepEqual(track.times, times);
  assert.equal(track.getInterpolation(), InterpolateLinear);
  assert.equal(q.length, 4);
  assert.notEqual(
    track.values.buffer,
    run.tracks.find((t) => t.name === track.name).values.buffer,
  );
  track.values.set(q, 96);
}
const vertices = 6995;
function sampler(clip) {
  const root = clone(draft.scene),
    mixer = new AnimationMixer(root);
  mixer.clipAction(clip).setLoop(LoopOnce, 1).play();
  const list = [],
    v = new Vector3();
  root.updateMatrixWorld(true);
  root.traverse((m) => {
    if (!m.isSkinnedMesh) return;
    const {
      skinIndex,
      skinWeight,
      _st88_source_vertex: ids,
    } = m.geometry.attributes;
    for (let i = 0; i < ids.count; i++) {
      let affected = false,
        weight = 0,
        leftWeight = 0;
      for (let j = 0; j < 4; j++) {
        const bone = m.skeleton.bones[skinIndex.getComponent(i, j)];
        if (bone.name === "FootL") leftWeight += skinWeight.getComponent(i, j);
        if (bone.name === "FootR") weight += skinWeight.getComponent(i, j);
        if (
          skinWeight.getComponent(i, j) > 0 &&
          Object.hasOwn(values, bone.name)
        )
          affected = true;
      }
      list.push({
        m,
        i,
        id: ids.getX(i),
        affected,
        foot: weight >= 0.9,
        leftFoot: leftWeight >= 0.9,
        bindY: m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).y,
      });
    }
  });
  assert.equal(list.length, vertices);
  return {
    list,
    at(t) {
      mixer.setTime(t);
      root.updateMatrixWorld(true);
      root.traverse((m) => {
        if (m.isSkinnedMesh) m.skeleton.update();
      });
      const xyz = new Float64Array(vertices * 3);
      list.forEach(({ m, i }, k) =>
        m
          .getVertexPosition(i, v)
          .applyMatrix4(m.matrixWorld)
          .toArray(xyz, 3 * k),
      );
      assert(xyz.every(Number.isFinite));
      return {
        xyz,
        mu: root.getObjectByName("Muzzle").getWorldPosition(v).toArray(),
      };
    },
  };
}
function candidate(weights) {
  const clip = run.clone(),
    patch = {};
  for (const name of Object.keys(values)) {
    const track = (c) => c.tracks.find((t) => t.name === name + ".quaternion");
    const src = track(run),
      dst = track(clip);
    assert.notEqual(src.values.buffer, dst.values.buffer);
    const q = (k) => new Quaternion().fromArray(src.values, 4 * k).normalize();
    patch[name] = weights.map((w, index) => {
      const k = index + 23;
      const mid = q(k - 1).slerp(q(k + 1), 0.5);
      q(k)
        .slerp(mid, w)
        .toArray(dst.values, k * 4);
      return Array.from(dst.values.slice(k * 4, k * 4 + 4));
    });
    if (weights[1] === 0.25) assert.deepEqual(patch[name][1], values[name]);
  }
  return { weights, patch, clip };
}
const variants = [
  { clip: run, label: "ST103" },
  { clip: trial, label: "ST107" },
  ...[
    [0.125, 0.25, 0.125],
    [0.25, 0.25, 0.25],
    [0.25, 0.5, 0.25],
  ].map(candidate),
];
const samplers = variants.map((x) => sampler(x.clip));
const all = samplers[0].list.map((_, i) => i);
const foot = all.filter((i) => samplers[0].list[i].foot);
assert.equal(foot.length, 302);
const left = samplers[0].list.filter((p) => p.leftFoot);
assert.equal(left.length, 302);
assert(left.every((p) => !p.affected));
const y0 = Math.min(...foot.map((i) => samplers[0].list[i].bindY));
const sole = foot.filter((i) => samplers[0].list[i].bindY <= y0 + 0.004);
assert.equal(sole.length, 30);
function stats(indices, f) {
  let peak = 0,
    sum = 0;
  for (const i of indices) {
    const j = 3 * i,
      dist = 1000 * Math.hypot(f(j), f(j + 1), f(j + 2));
    peak = Math.max(peak, dist);
    sum += dist ** 2;
  }
  return { peak, rms: Math.sqrt(sum / indices.length) };
}
const N = 128;
const points = new Map();
const samples = variants.map(() => ({
  peakShiftMm: 0,
  minimumRightYmm: Infinity,
}));
for (let i = 21 * N; i <= 27 * N; i++) {
  const key = i / N,
    k = Math.floor(key),
    t = times[k] + (key - k) * (times[k + 1] - times[k]);
  const poses = samplers.map((s) => s.at(t));
  const base = poses[0];
  for (const [index, { xyz, mu }] of poses.entries()) {
    assert.deepEqual(mu, base.mu);
    const delta = stats(all, (j) => {
      const diff = xyz[j] - base.xyz[j];
      if (!samplers[0].list[Math.floor(j / 3)].affected) assert.equal(diff, 0);
      return diff;
    });
    if (key <= 22 || key >= 26) assert.equal(delta.peak, 0);
    const row = samples[index];
    row.peakShiftMm = Math.max(row.peakShiftMm, delta.peak);
    row.minimumRightYmm = Math.min(
      row.minimumRightYmm,
      ...foot.map((j) => 1000 * xyz[3 * j + 1]),
    );
  }
  if (Math.abs(i - N * Math.round(key)) <= 4) points.set(i, { t, poses });
}
function evaluate(index, n) {
  const gaps = [22, 23, 24, 25, 26].map((k) => {
    const at = (s) => points.get(k * N + (s * N) / n);
    const xyz = (s) => at(s).poses[index].xyz;
    const velocity = (s, j) =>
      (4 * xyz(s)[j] - 3 * xyz(0)[j] - xyz(2 * s)[j]) /
      (2 * (at(s).t - at(0).t));
    const diff = (j) => velocity(1, j) - velocity(-1, j);
    return { k, body: stats(all, diff), sole: stats(sole, diff) };
  });
  const summary = (group) => ({
    peak: Math.max(...gaps.map((x) => x[group].peak)),
    rms: Math.hypot(...gaps.map((x) => x[group].rms)) / Math.sqrt(gaps.length),
  });
  return { n, gaps, body: summary("body"), sole: summary("sole") };
}
const results = variants.map(({ label, weights, patch }, i) => ({
  label,
  weights,
  patch,
  ...samples[i],
  grids: [64, 128].map((n) => evaluate(i, n)),
}));
assert(results.every((r) => r.minimumRightYmm > 1));
const controls = results.slice(0, 2);
for (const r of results.slice(2)) {
  r.eligible = controls.every((c) =>
    r.grids.every((g, i) =>
      ["body", "sole"].every((group) =>
        ["peak", "rms"].every(
          (metric) => g[group][metric] < c.grids[i][group][metric],
        ),
      ),
    ),
  );
}
const selected =
  results
    .filter((r) => r.eligible)
    // Break equal displacement by the lower dense-grid whole-body peak.
    .sort(
      (a, b) =>
        a.peakShiftMm - b.peakShiftMm ||
        a.grids[1].body.peak - b.grids[1].body.peak,
    )[0]?.weights ?? null;
console.log(JSON.stringify({ source, results, selected }, null, 2));
