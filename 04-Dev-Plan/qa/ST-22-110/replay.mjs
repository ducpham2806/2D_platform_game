import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  AnimationMixer,
  LoopOnce,
  Vector3,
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
        foot: weight >= 0.9,
        leftFoot: leftWeight >= 0.9,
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
const pair = () => [sampler(run), sampler(trial)];
const renderPair = pair();
export const posePair = (t) => renderPair.map((s) => s.at(t).xyz);
function distance(a, b, i) {
  return (
    1000 * Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2])
  );
}
function replay(n) {
  const [base, test] = pair();
  const feet = ["leftFoot", "foot"].map((f) =>
    base.list.flatMap((p, i) => (p[f] ? [3 * i] : [])),
  );
  const contacts = feet.map((ids) => {
    assert.equal(ids.length, 302);
    return { count: 0, windows: [], minYmm: Infinity };
  });
  const poses = [];
  let peak = 0,
    loopGapMm = 0,
    first,
    minBodyYmm = Infinity;
  const last = (times.length - 1) * n;
  for (let j = 0; j <= last; j++) {
    const key = j / n,
      k = Math.floor(key),
      t =
        j === last
          ? run.duration
          : times[k] + ((times[k + 1] - times[k]) * (j % n)) / n;
    const { xyz: a, mu } = base.at(t),
      { xyz: b, mu: other } = test.at(t);
    assert.deepEqual(mu, other);
    if (!j) first = b;
    let shift = 0,
      lowA = Infinity,
      lowB = Infinity;
    for (let i = 0; i < a.length; i += 3) {
      shift = Math.max(shift, distance(a, b, i));
      lowA = Math.min(lowA, a[i + 1]);
      lowB = Math.min(lowB, b[i + 1]);
      if (j === last) loopGapMm = Math.max(loopGapMm, distance(first, b, i));
    }
    assert(lowB >= Math.min(0, lowA));
    minBodyYmm = Math.min(minBodyYmm, 1000 * lowB);
    if (key <= 22 || key >= 26) assert.equal(shift, 0);
    peak = Math.max(peak, shift);
    feet.forEach((ids, s) => {
      const c = contacts[s];
      const height = (x) => 1000 * Math.min(...ids.map((i) => x[i + 1]));
      const y = height(a),
        z = height(b);
      assert.equal(y <= 1, z <= 1);
      if (!s || y <= 1) assert(ids.every((i) => distance(a, b, i) === 0));
      c.minYmm = Math.min(c.minYmm, z);
      if (y <= 1) {
        c.count++;
        if (c.windows.at(-1)?.[1] !== j - 1) c.windows.push([j, j]);
        else c.windows.at(-1)[1] = j;
      }
    });
    if (Number.isInteger(key) && key >= 22 && key <= 26)
      poses.push({ key, t, peak: shift, base: sha(a), trial: sha(b) });
  }
  assert(contacts.every((c) => c.count > 0));
  assert(Math.abs(peak - peakShiftMm) < 1e-6);
  return { n, samples: last + 1, contacts, peak, loopGapMm, minBodyYmm, poses };
}
if (import.meta.url === new URL(process.argv[1], "file:").href)
  console.log(
    JSON.stringify({ source, values, grids: [64, 128].map(replay) }, null, 2),
  );
