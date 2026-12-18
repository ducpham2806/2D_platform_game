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
  root.traverse((m) => {
    if (!m.isSkinnedMesh) return;
    const {
      skinIndex,
      skinWeight,
      _st88_source_vertex: ids,
    } = m.geometry.attributes;
    for (let i = 0; i < ids.count; i++) {
      let affected = false;
      for (let j = 0; j < 4; j++) {
        const bone = m.skeleton.bones[skinIndex.getComponent(i, j)];
        if (
          skinWeight.getComponent(i, j) > 0 &&
          Object.hasOwn(values, bone.name)
        )
          affected = true;
      }
      list.push({ m, i, id: ids.getX(i), affected });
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
const a = sampler(run),
  b = sampler(trial);
function stats(component) {
  let peak = -1,
    id,
    sum = 0;
  for (let i = 0; i < vertices; i++) {
    const j = 3 * i,
      dist =
        1000 * Math.hypot(component(j), component(j + 1), component(j + 2));
    if (dist > peak) {
      peak = dist;
      id = a.list[i].id;
    }
    sum += dist ** 2;
  }
  return { peak, rms: Math.sqrt(sum / vertices), id };
}
function grid(n) {
  const keyPoints = new Map(),
    poses = [],
    gaps = [];
  let largest = { peak: -1 };
  for (let i = 22 * n; i <= 26 * n; i++) {
    const k = Math.floor(i / n),
      key = i / n,
      t = times[k] + (key - k) * (times[k + 1] - times[k]);
    const left = a.at(t),
      right = b.at(t);
    assert.deepEqual(left.mu, right.mu);
    const delta = stats((j) => {
      const diff = right.xyz[j] - left.xyz[j];
      if (!a.list[Math.floor(j / 3)].affected) assert.equal(diff, 0);
      return diff;
    });
    if (key <= 23 || key >= 25) assert.equal(delta.peak, 0);
    if (delta.peak > largest.peak) largest = { ...delta, key };
    if (Math.abs(i - Math.round(key) * n) <= 2)
      keyPoints.set(i, { t, base: left.xyz, trial: right.xyz });
    if (key >= 23 && key <= 25 && i % (n / 2) === 0)
      poses.push({
        key,
        t,
        ...delta,
        base: sha(left.xyz),
        trial: sha(right.xyz),
      });
  }
  for (const k of [23, 24, 25]) {
    const at = (i) => keyPoints.get(k * n + i);
    function gap(field) {
      const velocity = (s, j) =>
        (4 * at(s)[field][j] - 3 * at(0)[field][j] - at(2 * s)[field][j]) /
        (2 * (at(s).t - at(0).t));
      return stats((j) => velocity(1, j) - velocity(-1, j));
    }
    gaps.push({ k, base: gap("base"), trial: gap("trial") });
  }
  const summary = (field) => ({
    peak: Math.max(...gaps.map((g) => g[field].peak)),
    rms: Math.hypot(...gaps.map((g) => g[field].rms)) / Math.sqrt(3),
  });
  const base = summary("base"),
    candidate = summary("trial");
  return {
    n,
    count: 4 * n + 1,
    largest,
    poses,
    gaps,
    base,
    candidate,
    improved: candidate.peak < base.peak && candidate.rms < base.rms,
  };
}
export function posePair(time) {
  return [a.at(time).xyz, b.at(time).xyz];
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const grids = [grid(64), grid(128)];
  assert.deepEqual(grids[0].poses, grids[1].poses);
  console.log(
    JSON.stringify(
      {
        source,
        values,
        unaffected: a.list.filter((x) => !x.affected).length,
        grids,
      },
      null,
      2,
    ),
  );
}
