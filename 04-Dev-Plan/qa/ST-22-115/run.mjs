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
      let dominant,
        largest = 0;
      let weight = 0,
        leftWeight = 0;
      for (let j = 0; j < 4; j++) {
        const bone = m.skeleton.bones[skinIndex.getComponent(i, j)];
        if (skinWeight.getComponent(i, j) > largest) {
          largest = skinWeight.getComponent(i, j);
          dominant = bone.name;
        }
        if (bone.name === "FootL") leftWeight += skinWeight.getComponent(i, j);
        if (bone.name === "FootR") weight += skinWeight.getComponent(i, j);
      }
      list.push({
        m,
        i,
        dominant,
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
function solve({ bone, ids }, s, xyz, offset, swivel) {
  const lift = clearance(1000 * Math.min(...ids.map((i) => xyz[3 * i + 1])));
  if (!lift && !(s === 1 && offset)) return;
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
  if (s === 1 && offset) target.add(offset);
  const axis = target.clone().sub(h),
    length = axis.length();
  assert(length > Math.abs(upper - lower) && length < upper + lower);
  axis.normalize();
  const bend = k.clone().sub(h).projectOnPlane(axis);
  assert(bend.length() > 1e-6);
  // Rotate in the plane perpendicular to the hip-to-target axis.
  // Lengths and ankle target stay fixed while the knee pole changes.
  if (s === 1 && swivel) bend.applyAxisAngle(axis, swivel);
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
import { measure, velocity } from "../ST-22-113/metrics.mjs";
const duration = run.duration;
const step = [times[1], duration - times.at(-2)];
const right = feet[1].ids;
const frame = (t, data, bone) => ({
  t,
  xyz: data.xyz,
  ankle: pos(bone).toArray(),
});
function ik(t, data, offset, swivel = 0) {
  const saved = bones.map((b) => b.quaternion.clone());
  feet.forEach((f, s) => solve(f, s, data.xyz, offset, swivel));
  const result = read();
  const f = frame(t, result, feet[1].bone);
  bones.forEach((b, i) => b.quaternion.copy(saved[i]));
  root.updateMatrixWorld(true);
  assert.deepEqual(data.mu, result.mu);
  return f;
}
const levels = [64, 128, 256, 512, 1024, 2048];
const at = (side, i, n) =>
  side ? duration - (step[1] * i) / n : (step[0] * i) / n;
const velocities = [0, 1].map((side) =>
  velocity(
    [0, 1, 2, 3].map((i) => {
      const t = at(side, i, 1024);
      if (!i) return { t };
      mixer.setTime(t);
      return ik(t, read());
    }),
    true,
  ),
);
const half = new Vector3()
  .fromArray(velocities[1])
  .sub(new Vector3().fromArray(velocities[0]))
  .multiplyScalar(0.5)
  .setY(0);
function envelope(t) {
  const side = t > duration / 2 ? 1 : 0;
  const dist = side ? duration - t : t;
  const u = (8 * dist) / step[side];
  return u >= 1 ? 0 : dist * (1 - u) ** 2;
}
const probes = [
  ...new Set(
    levels.flatMap((n) =>
      [0, 1].flatMap((s) => [0, 1, 2, 3].map((i) => at(s, i, n))),
    ),
  ),
].sort((a, b) => a - b);
const frames = new Map(probes.map((t) => [t, {}]));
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
const original = contact();
const rates = new Map([["XZ", 0]]);
for (const value of [0.125, 0.25, 0.5, 1])
  for (const sign of [1, -1]) rates.set(String(sign * value), sign * value);
const keys = [...rates.keys()];
const variants = Object.fromEntries(
  keys.map((k) => [k, { ...contact(), peakXZmm: 0 }]),
);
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
for (const t of [...new Set([...grid.keys(), ...probes])].sort(
  (a, b) => a - b,
)) {
  mixer.setTime(t);

  const data = read(),
    old = ik(t, data),
    factor = envelope(t),
    offset = factor ? half.clone().multiplyScalar(factor) : null;
  const j = grid.get(t),
    probe = frames.get(t);
  if (probe) probe.old = old;
  if (j !== undefined) record(original, old, j);
  for (const key of keys) {
    const stats = variants[key];
    const f = offset ? ik(t, data, offset, rates.get(key) * factor) : old;
    if (probe) probe[key] = f;
    if (j === undefined) continue;
    record(stats, f, j);
    if (!offset) continue;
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
const rows = levels.map((n) => {
  const compare = (interior) => {
    const results = {};
    let reference;
    for (const key of ["old", ...keys]) {
      const [start, end] = [0, 1].map((s) =>
        [0, 1, 2, 3].map((i) => frames.get(at(s, i, n))[key]),
      );
      const { jumps, ...r } = measure(start, end, interior, right);
      if (key === "old") reference = jumps;
      else {
        r.worse = 0;
        r.maxIncrease = 0;
        r.groups = {};
        jumps.forEach((v, i) => {
          const diff = v - reference[i];
          if (diff <= 1e-6) return;
          const bone = list[i].dominant;
          assert(bone);
          r.groups[bone] = (r.groups[bone] ?? 0) + 1;
          r.worse++;
          r.maxIncrease = Math.max(r.maxIncrease, diff);
        });
      }
      results[key] = r;
    }
    return results;
  };
  return { n, endpoint: compare(false), interior: compare(true) };
});
console.log(
  JSON.stringify(
    {
      source,
      velocities,
      original,
      variants,
      maxErrorMm,
      peakLengthChangeMm,
      rows,
    },
    null,
    2,
  ),
);
