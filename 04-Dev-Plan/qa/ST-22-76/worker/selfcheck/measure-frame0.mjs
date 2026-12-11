import { readFile, writeFile, mkdir, lstat, realpath } from "node:fs/promises";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { resolve, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
const [repoArg, outArg] = process.argv.slice(2);
assert(repoArg && outArg, "REPO FRESH_EXTERNAL_OUT");
const repo = await realpath(resolve(repoArg)),
  out = resolve(outArg);
assert(
  out !== "/" &&
    out !== repo &&
    !out.startsWith(repo + "/") &&
    !repo.startsWith(out + "/"),
);
for (let p = out; ; p = dirname(p)) {
  try {
    const st = await lstat(p);
    assert(st.isDirectory() && !st.isSymbolicLink());
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  if (dirname(p) === p) break;
}
try {
  await lstat(out);
  throw Error("Fresh output required");
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}
const b = "05-Assets/prototype-3d/review/kai-unit-k/";
const expected = {
  "single-rig-velocity-carry-study/single-rig-velocity-carry-session.mjs":
    "92c0e60d4abb5ab136b8bbefcaa3eb6924a3961d845f222eb13ecf76ee4eed31",
  "single-rig-velocity-carry-study/single-rig-velocity-carry-scenarios.json":
    "5950932064cfc0229964d5cf761d8369fecd3879337d021ff8b4eaafba014021",
  "land-plant-study/Unit-K-Land-Plant-draft.glb":
    "c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971",
  "vfx-fit-study/Unit-K-VFX-fit-study.glb":
    "19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f",
};
const inputHashes = {};
for (const [rel, pin] of Object.entries(expected)) {
  const sha = createHash("sha256")
    .update(await readFile(repo + "/" + b + rel))
    .digest("hex");
  assert.equal(sha, pin);
  inputHashes[b + rel] = sha;
}
const T = await import(
  pathToFileURL(repo + "/game/node_modules/three/build/three.module.js")
);
const { GLTFLoader } = await import(
  pathToFileURL(
    repo + "/game/node_modules/three/examples/jsm/loaders/GLTFLoader.js",
  )
);
const { clone } = await import(
  pathToFileURL(
    repo + "/game/node_modules/three/examples/jsm/utils/SkeletonUtils.js",
  )
);
const { createSingleRigVelocityCarrySession: create } = await import(
  pathToFileURL(
    repo +
      "/" +
      b +
      "single-rig-velocity-carry-study/single-rig-velocity-carry-session.mjs",
  )
);
assert.equal(T.REVISION, "170");
globalThis.ProgressEvent ??= class {
  constructor(type, fields) {
    this.type = type;
    Object.assign(this, fields);
  }
};
async function load(p) {
  let x = await readFile(repo + "/" + b + p);
  return new GLTFLoader().parseAsync(
    x.buffer.slice(x.byteOffset, x.byteOffset + x.byteLength),
    "",
  );
}
let cfg = JSON.parse(
  await readFile(
    repo +
      "/" +
      b +
      "single-rig-velocity-carry-study/single-rig-velocity-carry-scenarios.json",
    "utf8",
  ),
);
const g = await load("land-plant-study/Unit-K-Land-Plant-draft.glb"),
  fx = await load("vfx-fit-study/Unit-K-VFX-fit-study.glb"),
  s = create(T, g, fx, cfg, { cloneSkeleton: clone });
s.advance(0);
const root = s.getOwnedResources().characterRoot,
  meshes = [],
  bounds = new T.Box3(),
  regions = { Helmet: new T.Box3(), ForearmR: new T.Box3() };
root.updateMatrixWorld(true);
root.traverse((n) => {
  if (n.isSkinnedMesh) {
    const box = new T.Box3(),
      v = new T.Vector3(),
      indices = n.geometry.attributes.skinIndex,
      weights = n.geometry.attributes.skinWeight;
    for (let i = 0; i < n.geometry.attributes.position.count; i++) {
      n.getVertexPosition(i, v);
      v.applyMatrix4(n.matrixWorld);
      box.expandByPoint(v);
      for (const [name, region] of Object.entries(regions)) {
        let weight = 0;
        for (let k = 0; k < 4; k++)
          if (n.skeleton.bones[indices.getComponent(i, k)].name === name)
            weight += weights.getComponent(i, k);
        if (weight > 0.5) region.expandByPoint(v);
      }
    }
    bounds.union(box);
    meshes.push({
      name: n.name,
      parent: n.parent?.name,
      vertices: n.geometry.attributes.position.count,
      min: box.min.toArray(),
      max: box.max.toArray(),
    });
  }
});
const nodes = {};
for (const name of [
  "Helmet",
  "ArmR",
  "ForearmR",
  "Muzzle",
  "Pelvis",
  "Spine",
]) {
  const n = root.getObjectByName(name);
  nodes[name] = new T.Vector3().setFromMatrixPosition(n.matrixWorld).toArray();
}
const result = {
  inputHashes,
  status: "DRAFT_FRAMING_MEASUREMENT_NOT_ART_APPROVAL",
  basis:
    "Canonical control70 fresh session, advance(0), frame0/base Run phase .12, actual deformed world vertices",
  modelSha256: cfg.sourceSha256,
  configSha256:
    "5950932064cfc0229964d5cf761d8369fecd3879337d021ff8b4eaafba014021",
  bounds: {
    min: bounds.min.toArray(),
    max: bounds.max.toArray(),
    center: bounds.getCenter(new T.Vector3()).toArray(),
    size: bounds.getSize(new T.Vector3()).toArray(),
  },
  regions: Object.fromEntries(
    Object.entries(regions).map(([name, box]) => [
      name,
      {
        min: box.min.toArray(),
        max: box.max.toArray(),
        center: box.getCenter(new T.Vector3()).toArray(),
        size: box.getSize(new T.Vector3()).toArray(),
      },
    ]),
  ),
  nodes,
  meshes,
};
s.dispose();
await mkdir(out);
await writeFile(
  join(out, "framing-measurements.json"),
  JSON.stringify(result, null, 2) + "\n",
);
console.log(JSON.stringify(result, null, 2));
