import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { resolve, join } from "node:path";
assert.ok(
  process.argv[2] && process.argv[3],
  "Usage: node foot-source-check.mjs repo report.json",
);
const repo = resolve(process.argv[2]);
const game = join(repo, "game");
const T = await import(
  pathToFileURL(game + "/node_modules/three/build/three.module.js")
);
const { GLTFLoader } = await import(
  pathToFileURL(game + "/node_modules/three/examples/jsm/loaders/GLTFLoader.js")
);
const prefix = join(repo, "05-Assets/prototype-3d/review/kai-unit-k") + "/";
const result = [];
for (const [file, clip, side, time, expected] of [
  ["rig-v1/Unit-K-Rig.glb", "Pose_Check", "L", 1.3, -0.01397354],
  ["jump-v1/Unit-K-Jump.glb", "Jump", "R", 1 / 60, -0.00504062],
]) {
  const bytes = readFileSync(prefix + file);
  const { scene, animations } = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    "",
  );
  const meshes = [];
  scene.traverse((n) => {
    if (n.isSkinnedMesh) meshes.push(n);
  });
  const update = () => {
    scene.updateMatrixWorld(true);
    meshes.forEach((m) => m.skeleton.update());
  };
  update();
  const xyz = (m, i) =>
    m.getVertexPosition(i, new T.Vector3()).applyMatrix4(m.matrixWorld);
  const all = [];
  for (const m of meshes) {
    const s = m.geometry.attributes.skinIndex,
      w = m.geometry.attributes.skinWeight;
    for (let i = 0; i < s.count; i++) {
      let weight = 0;
      for (let k = 0; k < 4; k++)
        if (m.skeleton.bones[s.array[i * 4 + k]].name === `Foot${side}`)
          weight += w.array[i * 4 + k];
      if (weight >= 0.9) all.push({ m, i, bindY: xyz(m, i).y });
    }
  }
  const bottom = Math.min(...all.map((a) => a.bindY));
  const sole = all.filter((a) => a.bindY <= bottom + 0.004);
  const mixer = new T.AnimationMixer(scene),
    action = mixer
      .clipAction(animations.find((a) => a.name === clip))
      .setLoop(T.LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
  mixer.setTime(time);
  update();
  const minY = Math.min(...sole.map((a) => xyz(a.m, a.i).y));
  assert.equal(sole.length, 30);
  assert.ok(Math.abs(minY - expected) < 1e-8);
  result.push({
    file,
    clip,
    side,
    time,
    soleMarkers: sole.length,
    minYMeters: minY,
    scope:
      "Original source asset-space point measurement; not runtime collision or gameplay acceptance",
  });
}
writeFileSync(resolve(process.argv[3]), JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify(result, null, 2));
