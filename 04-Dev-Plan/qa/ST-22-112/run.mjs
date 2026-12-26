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
const bytes = readFileSync(new URL("ST-22-109/results.json", qa));
assert.equal(
  sha(bytes),
  "3f1d0d5b3dff54dc90ea0c4fbf4cefb10f86d346b295497a86c3deeaef635b49",
);
const { source, results, selected } = JSON.parse(bytes);
assert.equal(source, draft.hash);
const { patch: values, weights, eligible, peakShiftMm } = results[2];
assert(eligible);
assert.deepEqual(weights, selected);
const trial = run.clone();
const times = run.tracks.find((t) => t.name === "ShinR.quaternion").times;
assert.equal(times.at(-1), run.duration);
for (const [name, patch] of Object.entries(values)) {
  const track = trial.tracks.find((t) => t.name === name + ".quaternion");
  assert.deepEqual(track.times, times);
  assert.equal(track.getInterpolation(), InterpolateLinear);
  track.values.set(patch.flat(), 23 * 4);
}
const vertices = 6995;
function sampler(clip) {
  const root = clone(draft.scene),
    mixer = new AnimationMixer(root);
  mixer.clipAction(clip).setLoop(LoopOnce, 1).play().clampWhenFinished = true;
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
      let weight = 0,
        leftWeight = 0;
      for (let j = 0; j < 4; j++) {
        const bone = m.skeleton.bones[skinIndex.getComponent(i, j)];
        if (bone.name === "FootL") leftWeight += skinWeight.getComponent(i, j);
        if (bone.name === "FootR") weight += skinWeight.getComponent(i, j);
      }
      list.push({
        m,
        i,
        weights: [leftWeight, weight],
      });
    }
  });
  assert.equal(list.length, vertices);
  return {
    list,
    root,
    mixer,
    read() {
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
const { root, mixer, read, list } = sampler(trial);
const feet = ["FootL", "FootR"].map((name, s) => {
  const bone = root.getObjectByName(name);
  assert.equal(bone.children.length, 0);
  const ids = list.flatMap(({ weights }, i) => (weights[s] >= 0.9 ? [i] : []));
  assert.equal(ids.length, 302);
  return { bone, ids };
});
const stats = () => ({
  contacts: feet.map(() => ({
    count: 0,
    windows: [],
    minYmm: Infinity,
    below: [],
    worstSample: null,
  })),
  minBodyYmm: Infinity,
  edges: [],
});
const grids = [64, 128].map((n) => ({
  n,
  samples: (times.length - 1) * n + 1,
  base: stats(),
  corrected: stats(),
}));
function windowAt(w, j) {
  if (w.at(-1)?.[1] === j - 1) w.at(-1)[1] = j;
  else w.push([j, j]);
}
function record(stats, j, last, t, xyz) {
  if (j < 3 || j > last - 3) stats.edges.push({ t, xyz });
  for (let i = 1; i < xyz.length; i += 3)
    stats.minBodyYmm = Math.min(stats.minBodyYmm, xyz[i] * 1000);
  return feet.map(({ ids }, s) => {
    const h = 1000 * Math.min(...ids.map((i) => xyz[3 * i + 1]));
    const c = stats.contacts[s];
    if (h < c.minYmm) {
      c.minYmm = h;
      c.worstSample = j;
    }
    if (h < 0) windowAt(c.below, j);
    if (h <= 1) {
      c.count++;
      windowAt(c.windows, j);
    }
    return h <= 1;
  });
}
function finish(stats, jumps) {
  const { edges, ...report } = stats;
  const [a, b, c, x, y, z] = edges;
  const footJumpMmS = [0, 0];
  let gap = 0,
    jump = 0;
  const dt = b.t - a.t,
    end = z.t - y.t;
  assert(
    Math.abs((c.t - b.t) / dt - 1) < 1e-8 &&
      Math.abs((y.t - x.t) / end - 1) < 1e-8,
  );
  const delta = [],
    v = [];
  for (let i = 0; i < a.xyz.length; i += 3) {
    for (let k = i; k < i + 3; k++) {
      delta[k - i] = a.xyz[k] - z.xyz[k];
      v[k - i] =
        (-3 * a.xyz[k] + 4 * b.xyz[k] - c.xyz[k]) / (2 * dt) -
        (3 * z.xyz[k] - 4 * y.xyz[k] + x.xyz[k]) / (2 * end);
    }
    gap = Math.max(gap, 1000 * Math.hypot(...delta));
    jump = Math.max(jump, 1000 * Math.hypot(...v));
    jumps.push(1000 * Math.hypot(...v));
    list[i / 3].weights.forEach((w, s) => {
      if (w >= 0.9)
        footJumpMmS[s] = Math.max(footJumpMmS[s], 1000 * Math.hypot(...v));
    });
  }
  return { ...report, loopGapMm: gap, loopVelocityJumpMmS: jump, footJumpMmS };
}
// Clearance in mm. Zero slope at the floor on both sides.
// Round the max(0.6, 0.02-y) corner over a 0.1 mm band.
function clearance(y) {
  if (y >= 1) return 0;
  if (y > 0) return 0.6 * (1 - y * y * (3 - 2 * y));
  const d = 0.02 - y - 0.6;
  if (d <= -0.05) return 0.6;
  if (d >= 0.05) return 0.02 - y;
  return 0.6 + (d + 0.05) ** 2 / 0.2;
}
const pos = (b) => b.getWorldPosition(new Vector3());
const rot = (b) => b.getWorldQuaternion(new Quaternion()).normalize();
function aim(bone, child, target) {
  const p = pos(bone);
  const delta = new Quaternion().setFromUnitVectors(
    pos(child).sub(p).normalize(),
    target.clone().sub(p).normalize(),
  );
  const local = rot(bone.parent).invert().multiply(delta).multiply(rot(bone));
  bone.quaternion.copy(local.normalize());
}
const peakLiftMm = [0, 0],
  peakLengthChangeMm = [0, 0];
let maxErrorMm = 0;
function solve({ bone, ids }, s, xyz) {
  const lift = clearance(1000 * Math.min(...ids.map((i) => xyz[3 * i + 1])));
  if (!lift) return;
  peakLiftMm[s] = Math.max(peakLiftMm[s], lift);
  const shin = bone.parent,
    thigh = shin.parent;
  const h = pos(thigh),
    k = pos(shin),
    a = pos(bone),
    q = rot(bone);
  const upper = h.distanceTo(k),
    lower = k.distanceTo(a);
  const target = a.clone();
  target.y += lift / 1000;
  const axis = target.clone().sub(h),
    length = axis.length();
  assert(length > Math.abs(upper - lower) && length < upper + lower);
  axis.normalize();
  const bend = k.clone().sub(h).projectOnPlane(axis);
  assert(bend.length() > 1e-6);
  const along = (upper ** 2 - lower ** 2 + length ** 2) / (2 * length);
  const knee = h
    .clone()
    .addScaledVector(axis, along)
    .addScaledVector(bend.normalize(), Math.sqrt(upper ** 2 - along ** 2));
  aim(thigh, shin, knee);
  aim(shin, bone, target);
  bone.quaternion.copy(rot(shin).invert().multiply(q).normalize());
  const newK = pos(shin),
    newA = pos(bone);
  maxErrorMm = Math.max(maxErrorMm, 1000 * newA.distanceTo(target));
  peakLengthChangeMm[s] = Math.max(
    peakLengthChangeMm[s],
    1000 * Math.abs(h.distanceTo(newK) - upper),
    1000 * Math.abs(newK.distanceTo(newA) - lower),
  );
}
const bones = feet.flatMap(({ bone }) => [
  bone,
  bone.parent,
  bone.parent.parent,
]);
const last = grids[1].samples - 1;
function sample(t) {
  mixer.setTime(t);
  const a = read();
  const saved = bones.map((b) => b.quaternion.clone());
  feet.forEach((f, s) => solve(f, s, a.xyz));
  const b = read();
  bones.forEach((bone, i) => bone.quaternion.copy(saved[i]));
  assert.deepEqual(a.mu, b.mu);
  return [a.xyz, b.xyz];
}
// Probe only the two one-sided stencils at finer resolutions.
// Reuse the endpoints from the full pass so LoopOnce ends only once.
const probes = [256, 512, 1024, 2048].map((n) => ({
  n,
  base: [],
  corrected: [],
}));
function addProbe(p, t) {
  const [a, b] = sample(t);
  p.base.push({ t, xyz: a });
  p.corrected.push({ t, xyz: b });
}
for (let j = 0; j <= last; j++) {
  if (j === last)
    for (const p of probes)
      for (const i of [2, 1])
        addProbe(p, run.duration - (i * (run.duration - times.at(-2))) / p.n);

  const k = Math.floor(j / 128);
  const t =
    j === last
      ? run.duration
      : times[k] + ((times[k + 1] - times[k]) * (j % 128)) / 128;
  const [a, b] = sample(t);
  if (j === 0)
    for (const p of probes)
      for (const i of [1, 2]) addProbe(p, (i * times[1]) / p.n);
  for (const grid of grids) {
    const index = (j * grid.n) / 128;
    if (!Number.isInteger(index)) continue;
    record(grid.base, index, grid.samples - 1, t, a);
    record(grid.corrected, index, grid.samples - 1, t, b);
  }
}
const reports = grids.map(({ n, samples, base, corrected }) => {
  const before = [],
    after = [];
  const result = {
    n,
    samples,
    ...finish(base, before),
    corrected: finish(corrected, after),
  };
  const increases = after.map((v, i) => v - before[i]).filter((v) => v > 1e-6);
  return {
    ...result,
    worseVertices: increases.length,
    maxIncreaseMmS: Math.max(0, ...increases),
  };
});
const seam = probes.map((p) => {
  const edge = (label) => ({
    edges: [
      grids[1][label].edges[0],
      ...p[label],
      grids[1][label].edges.at(-1),
    ],
  });
  const before = [],
    after = [];
  const base = finish(edge("base"), before),
    corrected = finish(edge("corrected"), after);
  const increases = after.map((v, i) => v - before[i]).filter((v) => v > 1e-6);
  return {
    n: p.n,
    base,
    corrected,
    worseVertices: increases.length,
    maxIncreaseMmS: Math.max(0, ...increases),
  };
});
console.log(
  JSON.stringify(
    {
      source,
      peakLiftMm,
      peakLengthChangeMm,
      maxErrorMm,
      grids: reports,
      seam,
    },
    null,
    2,
  ),
);
