import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import * as THREE from "../../../game/node_modules/three/build/three.module.js";
import { GLTFLoader } from "../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "../../../game/node_modules/three/examples/jsm/utils/SkeletonUtils.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const repo = resolve(here, "../../..");
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const tmp = mkdtempSync(join(tmpdir(), "jump99-"));
function compare(gltf, row, target, clip) {
  const root = clone(gltf.scene);
  const mixer = new THREE.AnimationMixer(root);
  const action = mixer.clipAction(clip);
  try {
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    mixer.setTime(row.clock.actualSeconds);
    assert.equal(action.time, row.clock.actualSeconds);
    root.updateMatrixWorld(true);
    let squared = 0;
    const points = Buffer.alloc(6995 * 24);
    let max = 0,
      count = 0,
      sourceId;
    const v = new THREE.Vector3(),
      seen = new Set();
    root.traverse((m) => {
      if (!m.isSkinnedMesh) return;
      m.skeleton.update();
      const ids = m.geometry.getAttribute("_st88_source_vertex");
      for (let i = 0; i < ids.count; i++) {
        m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld);
        const id = ids.getX(i),
          [x, y, z] = target[id];
        const error = Math.hypot(v.x - x, -v.z - y, v.y - z);
        assert(Number.isFinite(error));
        if (error > max) {
          max = error;
          sourceId = id;
        }
        squared += error * error;
        points.writeDoubleLE(v.x, count * 24);
        points.writeDoubleLE(-v.z, count * 24 + 8);
        points.writeDoubleLE(v.y, count * 24 + 16);
        count++;
        seen.add(id);
      }
    });
    assert.equal(count, 6995);
    assert.equal(seen.size, 6832);
    const mu = root.getObjectByName("Muzzle").getWorldPosition(v);
    const muzzle = [mu.x, -mu.z, mu.y];
    const muzzleError = Math.hypot(
      ...muzzle.map((x, i) => x - row.muzzleOrigin[i]),
    );
    assert(Number.isFinite(muzzleError));
    return {
      max,
      sourceId,
      squared,
      rms: Math.sqrt(squared / count),
      positions: sha(points),
      muzzle,
      muzzleError,
    };
  } finally {
    mixer.stopAllAction();
    mixer.uncacheRoot(root);
  }
}
const sha = (b) => createHash("sha256").update(b).digest("hex");
async function load(bytes) {
  const gltf = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    "",
  );
  const clip = THREE.AnimationClip.findByName(gltf.animations, "Jump");
  const track = clip.tracks.find(
    (t) =>
      t.name ===
      THREE.PropertyBinding.sanitizeNodeName("Thigh.R") + ".quaternion",
  );
  return { gltf, clip, track };
}
try {
  const folder = join(repo, "05-Assets/prototype-3d/review/kai-unit-k");
  const a = readFileSync(
    join(
      folder,
      "full-animation-bundle-study/Unit-K-AllClips-SignGuard-draft.glb",
    ),
  );
  const expected = execFileSync("python", [join(here, "draft.py")], {
    maxBuffer: 2000000,
  });
  const b = process.argv.includes("--saved")
    ? readFileSync(join(folder, "jump-thigh-study/Unit-K-Jump-Thigh-draft.glb"))
    : expected;
  assert.deepEqual(b, expected);
  const base = await load(a),
    trial = await load(b);
  const times = Array.from(base.track.times);
  assert.deepEqual(trial.track.times, base.track.times);
  assert.deepEqual(
    Array.from(trial.track.values),
    read(join(here, "../ST-22-98/results.json")).trialValues,
  );
  writeFileSync(join(tmp, "times.json"), JSON.stringify(times));
  execFileSync(
    "blender",
    [
      "--background",
      "--factory-startup",
      "--disable-autoexec",
      "--python-exit-code",
      "1",
      "--python",
      join(here, "source.py"),
      "--",
      repo,
      tmp,
    ],
    {
      cwd: tmp,
      stdio: ["ignore", 2, 2],
      timeout: 180000,
      env: {
        ...process.env,
        BLENDER_USER_CONFIG: join(tmp, "cfg"),
        XDG_CACHE_HOME: tmp,
        BLENDER_USER_EXTENSIONS: join(tmp, "extensions"),
        PYTHONDONTWRITEBYTECODE: "1",
      },
    },
  );
  const { rows, blender } = read(join(tmp, "source.json"));
  assert.equal(THREE.REVISION, "170");
  const prior = new Map();
  for (let task = 92; task <= 97; task++) {
    const old = read(join(here, "../ST-22-" + task + "/results.json"));
    for (const r of old.rows) prior.set(task + ":" + r.rowId, r);
  }
  assert.equal(rows.length, 90);
  for (const row of rows) {
    const target = read(join(tmp, row.rowId + "-B-points.json"));
    row.base = compare(base.gltf, row, target, base.clip);
    row.trial = compare(trial.gltf, row, target, trial.clip);
    assert.deepEqual(row.base.muzzle, row.trial.muzzle);
    const t = row.clock.actualSeconds;
    row.inside = t > times[7] && t < times[12];
    if (!row.inside) assert.equal(row.base.positions, row.trial.positions);
    for (const [task, id] of row.controls ?? []) {
      const old = prior.get(task + ":" + id);
      const ref =
        task === 92
          ? old.guarded
          : task === 93
            ? old.guarded.baseline
            : old.baseline;
      assert.equal(ref.sourceId, row.base.sourceId);
      assert(Math.abs((ref.max ?? ref.maxVertex) - row.base.max) < 1e-12);
    }
  }
  const fresh = rows.filter((r) => !r.controls && r.inside);
  assert.equal(fresh.length, 25);
  function metrics(key) {
    return {
      peak: Math.max(...fresh.map((r) => r[key].max)),
      rms: Math.sqrt(
        fresh.reduce((s, r) => s + r[key].squared, 0) / (fresh.length * 6995),
      ),
    };
  }
  const before = metrics("base"),
    after = metrics("trial");
  const eligible = after.peak < before.peak && after.rms < before.rms;
  console.log(
    JSON.stringify(
      {
        blender,
        three: THREE.REVISION,
        units: "m",
        source: sha(a),
        draft: sha(b),
        before,
        after,
        eligible,
        rows,
      },
      null,
      2,
    ),
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
