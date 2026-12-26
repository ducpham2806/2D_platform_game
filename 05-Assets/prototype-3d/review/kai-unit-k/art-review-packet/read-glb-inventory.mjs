/** ST77 read-only factual inventory. REPO FRESH_EXTERNAL_OUT */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir, lstat, realpath } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
export const modelRelative =
  "05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb";
export const modelSha256 =
  "c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971";
export const sha = (b) => createHash("sha256").update(b).digest("hex");
export async function freshExternal(repoArg, outArg) {
  const repo = await realpath(resolve(repoArg)),
    out = resolve(outArg);
  assert(
    out !== "/" &&
      out !== repo &&
      !out.startsWith(repo + "/") &&
      !repo.startsWith(out + "/"),
    "Fresh external output required",
  );
  for (let p = out; ; p = dirname(p)) {
    try {
      const s = await lstat(p);
      assert(
        s.isDirectory() && !s.isSymbolicLink(),
        "No symlink output ancestors",
      );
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
  return { repo, out };
}
export async function inventory(repo) {
  const bytes = await readFile(join(repo, modelRelative));
  assert.equal(sha(bytes), modelSha256);
  assert.equal(bytes.readUInt32LE(0), 0x46546c67);
  assert.equal(bytes.readUInt32LE(4), 2);
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  let gltf, bin;
  for (let p = 12; p < bytes.length;) {
    const size = bytes.readUInt32LE(p),
      type = bytes.readUInt32LE(p + 4),
      chunk = bytes.subarray(p + 8, p + 8 + size);
    if (type === 0x4e4f534a) gltf = JSON.parse(chunk.toString());
    if (type === 0x004e4942) bin = chunk;
    p += 8 + size;
  }
  assert(gltf && bin);
  assert.equal(gltf.buffers.length, 1);
  assert(!gltf.buffers[0].uri);
  const width = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  function accessor(index) {
    const a = gltf.accessors[index],
      v = gltf.bufferViews[a.bufferView];
    assert.equal(a.componentType, 5126);
    assert(!a.sparse);
    const n = width[a.type],
      stride = v.byteStride ?? 4 * n,
      start = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    return Array.from({ length: a.count }, (_, i) =>
      Array.from({ length: n }, (_, j) =>
        bin.readFloatLE(start + i * stride + j * 4),
      ),
    );
  }
  const parents = new Map();
  gltf.nodes.forEach((n, i) =>
    (n.children ?? []).forEach((child) => {
      assert(!parents.has(child));
      parents.set(child, i);
    }),
  );
  const clips = gltf.animations.map((a) => {
    const times = a.samplers.flatMap((s) => accessor(s.input).flat());
    return {
      name: a.name,
      durationSeconds: Math.max(...times),
      firstKeySeconds: Math.min(...times),
      channels: a.channels.length,
      samplers: a.samplers.length,
      targetPaths: [...new Set(a.channels.map((c) => c.target.path))].sort(),
      targetNodeNames: [
        ...new Set(a.channels.map((c) => gltf.nodes[c.target.node].name)),
      ].sort(),
    };
  });
  const req = createRequire(join(repo, "game/package.json")),
    { GLTFLoader } = await import(
      pathToFileURL(req.resolve("three/examples/jsm/loaders/GLTFLoader.js"))
    );
  globalThis.ProgressEvent ??= class ProgressEvent {
    constructor(type, init = {}) {
      this.type = type;
      Object.assign(this, init);
    }
  };
  const loaded = await new Promise((res, rej) =>
    new GLTFLoader().parse(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      "",
      res,
      rej,
    ),
  );
  const loadedMeshes = [],
    loadedBones = [];
  loaded.scene.traverse((n) => {
    if (n.isSkinnedMesh)
      loadedMeshes.push({
        name: n.name,
        vertices: n.geometry.attributes.position.count,
        skeletonJointCount: n.skeleton.bones.length,
      });
    if (n.isBone) loadedBones.push(n.name);
  });
  const rawMuzzle = gltf.nodes.findIndex((n) => n.name === "Muzzle"),
    rawParent = gltf.nodes[parents.get(rawMuzzle)];
  assert(rawMuzzle >= 0 && rawParent);
  const required = ["Idle", "Run", "Jump", "Fall", "Land", "Dash", "Shoot"];
  const primitives = gltf.meshes.flatMap((m, meshIndex) =>
    m.primitives.map((p, primitiveIndex) => ({
      meshIndex,
      primitiveIndex,
      mode: p.mode ?? 4,
      positionVertices: gltf.accessors[p.attributes.POSITION].count,
      indexCount:
        p.indices === undefined ? null : gltf.accessors[p.indices].count,
      triangleCount:
        (p.mode ?? 4) === 4
          ? (p.indices === undefined
              ? gltf.accessors[p.attributes.POSITION].count
              : gltf.accessors[p.indices].count) / 3
          : null,
      materialIndex: p.material,
    })),
  );
  assert.equal(loadedMeshes.length, 6);
  assert.equal(
    loadedMeshes.reduce((n, m) => n + m.vertices, 0),
    6832,
  );
  assert.equal(gltf.skins[0].joints.length, 13);
  assert.equal(loadedBones.length, 13);
  return {
    schema: "ST77_FACTUAL_GLB_INVENTORY_V1",
    status: "FACT_INVENTORY_NOT_ASSET_APPROVAL",
    source: { path: modelRelative, sha256: modelSha256, bytes: bytes.length },
    glbVersion: 2,
    embeddedBufferCount: gltf.buffers.length,
    rawGltfMeshCount: gltf.meshes.length,
    rawPrimitiveCount: primitives.length,
    primitives,
    loaderSkinnedMeshes: loadedMeshes,
    positionVerticesAcrossPrimitives: primitives.reduce(
      (n, p) => n + p.positionVertices,
      0,
    ),
    triangleCount: primitives.reduce((n, p) => n + p.triangleCount, 0),
    skinJointNamesRaw: gltf.skins[0].joints.map((i) => gltf.nodes[i].name),
    loaderBoneNamesSanitized: loadedBones,
    rawNodeCount: gltf.nodes.length,
    socket: {
      rawNode: "Muzzle",
      rawParent: rawParent.name,
      loaderNode: loaded.scene.getObjectByName("Muzzle").name,
      loaderParent: loaded.scene.getObjectByName("Muzzle").parent.name,
      rawTranslation: gltf.nodes[rawMuzzle].translation ?? [0, 0, 0],
      sourceAxisAnnotation: {
        axis: "+Y_LOCAL",
        basis:
          "Frozen observer71 measures Muzzle local +Y, source socket convention; not a new runtime axis rule",
        relative:
          "05-Assets/prototype-3d/review/kai-unit-k/single-rig-aim-cue-study/single-rig-aim-reference.mjs",
        sha256:
          "e98b27dadef735ba882b377ed761a529e665c3d33e49b1bf4ed4d0cba3665fbc",
      },
    },
    clips,
    totalClipCount: clips.length,
    requiredRuntimeNamesReference: {
      names: required,
      source:
        "canvas/documents/unit-k-production.md at ff92f5219bb42062430d76031bb73011802044d6",
      present: required.filter((name) => clips.some((c) => c.name === name)),
      missing: required.filter((name) => !clips.some((c) => c.name === name)),
      note: "Name membership only;11 total clips including4 auxiliaries. Not clip quality, skin validation or runtime asset gate acceptance.",
    },
    materials: gltf.materials.map((m, index) => ({
      index,
      name: m.name,
      pbrMetallicRoughness: m.pbrMetallicRoughness,
      emissiveFactor: m.emissiveFactor ?? [0, 0, 0],
      extensions: m.extensions ?? {},
    })),
    textureCount: gltf.textures?.length ?? 0,
    imageCount: gltf.images?.length ?? 0,
    limitations: [
      "6 Three SkinnedMeshes are loader render units; raw glTF has1 mesh and6 primitives",
      "13 skin joints do not establish finger count or articulation",
      "Material names/numeric factors are file facts, not a concept palette or PBR match",
      "No topology/contact/animation quality/art/runtime/G1 acceptance",
    ],
  };
}
if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
) {
  const [repoArg, outArg] = process.argv.slice(2);
  assert(repoArg && outArg, "REPO FRESH_EXTERNAL_OUT");
  const { repo, out } = await freshExternal(repoArg, outArg);
  await mkdir(out);
  await writeFile(
    join(out, "glb-inventory.json"),
    JSON.stringify(await inventory(repo), null, 2) + "\n",
  );
}
