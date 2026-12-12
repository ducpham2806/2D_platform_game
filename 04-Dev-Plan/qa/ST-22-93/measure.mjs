import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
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
const previous = read(join(here, "../ST-22-92/results.json"));
const tmp = mkdtempSync(join(tmpdir(), "jump93-"));
const controls = ["Pelvis", "Thigh.R"];

function compare(gltf, row, target, replacement) {
  const root = clone(gltf.scene);
  const mixer = new THREE.AnimationMixer(root);
  const action = mixer.clipAction(
    THREE.AnimationClip.findByName(gltf.animations, "Jump"),
  );
  try {
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    mixer.setTime(row.clock.actualSeconds);
    assert.equal(action.time, row.clock.actualSeconds);
    const joints = Object.fromEntries(
      controls.map((name) => [
        name,
        root.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name)),
      ]),
    );
    assert.equal(joints["Thigh.R"].parent, joints.Pelvis);
    const angles = {};
    for (const name of controls) {
      const ref = new THREE.Quaternion()
        .fromArray(row.rotations[name])
        .normalize();
      const q = joints[name].quaternion;
      angles[name] = THREE.MathUtils.radToDeg(
        q.clone().normalize().angleTo(ref),
      );
      if (name === replacement) q.copy(ref);
    }
    root.updateMatrixWorld(true);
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
        count++;
        seen.add(id);
      }
    });
    assert.equal(count, 6995);
    assert.equal(seen.size, 6832);
    return { max, sourceId, ...(replacement ? {} : { degrees: angles }) };
  } finally {
    mixer.stopAllAction();
    mixer.uncacheRoot(root);
  }
}
try {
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
  const report = { blender, three: THREE.REVISION, units: "m", rows };
  for (const role of ["raw", "guarded"]) {
    const input = read(
      join(here, "../ST-22-91/bundle-preflight-" + role + ".json"),
    ).input;
    const bytes = readFileSync(
      join(
        repo,
        "05-Assets/prototype-3d/review/kai-unit-k/full-animation-bundle-study",
        basename(input),
      ),
    );
    report[role] = createHash("sha256").update(bytes).digest("hex");
    assert.equal(report[role], previous[role].sha256);
    const gltf = await new GLTFLoader().parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      "",
    );
    for (const row of rows) {
      const target = read(join(tmp, row.rowId + "-B-points.json"));
      const baseline = compare(gltf, row, target, null);
      const old = previous.rows.find((r) => r.rowId === row.rowId)[role];
      assert(Math.abs(old.maxVertex - baseline.max) < 1e-12);
      assert.equal(old.sourceId, baseline.sourceId);
      row[role] = { baseline };
      for (const name of controls)
        row[role][name] = compare(gltf, row, target, name);
    }
  }
  console.log(JSON.stringify(report, null, 2));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
