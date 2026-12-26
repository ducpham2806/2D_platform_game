// Self-verification through the game's actual GLTFLoader, distinct from raw packing.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
const [repoArg, dirArg] = process.argv.slice(2);
assert.ok(
  repoArg && dirArg,
  "Usage: node verify-motion.mjs repo libraryDirectory",
);
const repo = resolve(repoArg),
  dir = resolve(dirArg),
  game = join(repo, "game");
const THREE = await import(
  pathToFileURL(join(game, "node_modules/three/build/three.module.js"))
);
const { GLTFLoader } = await import(
  pathToFileURL(
    join(game, "node_modules/three/examples/jsm/loaders/GLTFLoader.js"),
  )
);
assert.equal(THREE.REVISION, "170");
const sha = (b) => createHash("sha256").update(b).digest("hex");
async function load(path) {
  const b = readFileSync(path);
  const gltf = await new GLTFLoader().parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
    "",
  );
  gltf.scene.updateMatrixWorld(true);
  return gltf;
}
function setup(gltf) {
  return {
    gltf,
    mixer: new THREE.AnimationMixer(gltf.scene),
    defaults: (() => {
      const a = [];
      gltf.scene.traverse((n) =>
        a.push([n, n.position.clone(), n.quaternion.clone(), n.scale.clone()]),
      );
      return a;
    })(),
  };
}
function reset(state, clip) {
  state.mixer.stopAllAction();
  for (const [n, p, q, s] of state.defaults) {
    n.position.copy(p);
    n.quaternion.copy(q);
    n.scale.copy(s);
  }
  const action = state.mixer.clipAction(clip);
  action.reset().setLoop(THREE.LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
}
function sample(state, time) {
  state.mixer.setTime(time);
  state.gltf.scene.updateMatrixWorld(true);
  state.gltf.scene.traverse((n) => {
    if (n.isSkinnedMesh) n.skeleton.update();
  });
}
const manifest = JSON.parse(readFileSync(join(dir, "assembly-audit.json"))),
  library = setup(await load(join(dir, manifest.output.file)));
const results = [];
for (const item of manifest.sources) {
  assert.equal(sha(readFileSync(join(repo, item.path))), item.sha256);
  const source = setup(await load(join(repo, item.path)));
  for (const original of source.gltf.animations) {
    const copy = THREE.AnimationClip.findByName(
      library.gltf.animations,
      original.name,
    );
    assert.ok(copy);
    assert.equal(copy.duration, original.duration);
    assert.equal(copy.tracks.length, original.tracks.length);
    const tracks = new Map(copy.tracks.map((t) => [t.name, t]));
    for (const t of original.tracks) {
      const o = tracks.get(t.name);
      assert.ok(o);
      assert.equal(o.getInterpolation(), t.getInterpolation());
      assert.deepEqual(o.times, t.times);
      assert.deepEqual(o.values, t.values);
    }
    reset(source, original);
    reset(library, copy);
    const times = [
      ...new Set([
        0,
        original.duration,
        ...Array.from({ length: Math.ceil(original.duration * 30) }, (_, i) =>
          Math.min(i / 30, original.duration),
        ),
        ...original.tracks.flatMap((t) => [...t.times]),
      ]),
    ].sort((a, b) => a - b);
    let maxMatrixError = 0,
      maxSocketError = 0;
    for (const time of times) {
      sample(source, time);
      sample(library, time);
      for (const name of item.joints) {
        const key = name.replace(/[\[\]\.:/]/g, "");
        const a = source.gltf.scene.getObjectByName(key),
          b = library.gltf.scene.getObjectByName(key);
        assert.ok(a && b, name);
        for (let k = 0; k < 16; k++)
          maxMatrixError = Math.max(
            maxMatrixError,
            Math.abs(a.matrixWorld.elements[k] - b.matrixWorld.elements[k]),
          );
      }
      const a = source.gltf.scene
          .getObjectByName("Muzzle")
          .getWorldPosition(new THREE.Vector3()),
        b = library.gltf.scene
          .getObjectByName("Muzzle")
          .getWorldPosition(new THREE.Vector3());
      maxSocketError = Math.max(maxSocketError, a.distanceTo(b));
    }
    assert.ok(maxMatrixError < 0.00001);
    assert.ok(maxSocketError < 0.00001);
    results.push({
      clip: original.name,
      source: item.path,
      duration: original.duration,
      samples: times.length,
      trackArraysExact: true,
      maxMatrixError,
      maxSocketError,
    });
  }
}
assert.equal(results.length, 8);
const report = {
  status: "SELF_CHECK_PASS_INDEPENDENT_REVIEW_PENDING",
  scope:
    "Original sampler tracks, bone world matrices and socket comparison; no retarget, new motion or runtime swap.",
  threeRevision: THREE.REVISION,
  librarySha256: sha(readFileSync(join(dir, manifest.output.file))),
  results,
  missingRuntimeClips: manifest.missingRuntimeClips,
  limitations: [
    "Worker and reviewer agents were unavailable for completion. Root assembled and self-verified this draft; independent OWR review remains pending.",
    "No animation loop/seam/gameplay acceptance or real-device check.",
  ],
};
writeFileSync(
  join(dir, "loader-audit.json"),
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify(report, null, 2));
