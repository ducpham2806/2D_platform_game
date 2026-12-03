// Recovered-source animation packing only. Refuses incompatible rigs; no retargeting.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
const [repoArg, outArg] = process.argv.slice(2);
assert.ok(
  repoArg && outArg,
  "Usage: node assemble-motion.mjs repo outputDirectory",
);
const repo = resolve(repoArg),
  out = resolve(outArg);
const { parseGlb, inspectGlb } = await import(
  pathToFileURL(join(repo, "game/scripts/asset-check-lib.mjs"))
);
const prefix = "05-Assets/prototype-3d/review/kai-unit-k/";
const paths = [
  "rig-v1/Unit-K-Rig.glb",
  "run-v1/Unit-K-Run.glb",
  "jump-v1/Unit-K-Jump.glb",
  "dash-v1/Unit-K-Dash.glb",
  "air-v1/Unit-K-Air.glb",
];
const sha = (b) => createHash("sha256").update(b).digest("hex");
function load(path) {
  const raw = readFileSync(join(repo, prefix, path)),
    parsed = parseGlb(raw);
  const start = 20 + raw.readUInt32LE(12) + 8;
  return {
    path: prefix + path,
    raw,
    sha256: sha(raw),
    doc: parsed.document,
    decoded: parsed.decoded,
    bin: raw.subarray(start),
  };
}
const sources = paths.map(load),
  base = sources[0];
const doc = structuredClone(base.doc);
doc.animations = [];
function nodeNames(source) {
  const names = source.doc.nodes.map((n) => n.name);
  assert.equal(new Set(names).size, names.length, "Unique node names required");
  assert.ok(names.every(Boolean));
  return names;
}
const baseNames = nodeNames(base),
  parents = (source) => {
    const names = nodeNames(source),
      result = {};
    source.doc.nodes.forEach((n, i) => {
      for (const child of n.children ?? []) result[names[child]] = names[i];
    });
    return result;
  };
const baseParents = parents(base),
  baseJoints = base.doc.skins[0].joints.map((i) => baseNames[i]);
const pieces = [
  Buffer.from(base.bin.subarray(0, base.doc.buffers[0].byteLength)),
];
let length = pieces[0].length;
function append(bytes) {
  const pad = (4 - (length % 4)) % 4;
  if (pad) {
    pieces.push(Buffer.alloc(pad));
    length += pad;
  }
  const offset = length;
  pieces.push(bytes);
  length += bytes.length;
  return offset;
}
const audit = {
  status: "DRAFT_PACKED_SELF_CHECKED",
  scope:
    "Recovered animation library, not Tripo output or runtime-ready Kai. Independent OWR review pending.",
  sources: [],
  clips: [],
  missingRuntimeClips: ["Fall", "Land", "Shoot"],
  epsilon: 0.000005,
};
const used = new Set();
for (const source of sources) {
  const names = nodeNames(source);
  assert.deepEqual([...names].sort(), [...baseNames].sort());
  assert.deepEqual(parents(source), baseParents);
  assert.equal(source.doc.skins.length, 1);
  assert.deepEqual(
    source.doc.skins[0].joints.map((i) => names[i]),
    baseJoints,
  );
  const ibm = source.decoded[source.doc.skins[0].inverseBindMatrices],
    reference = base.decoded[base.doc.skins[0].inverseBindMatrices];
  assert.equal(ibm.count, reference.count);
  assert.equal(ibm.type, "MAT4");
  let bindError = 0,
    trsError = 0;
  for (let r = 0; r < ibm.count; r++)
    for (let c = 0; c < 16; c++)
      bindError = Math.max(
        bindError,
        Math.abs(ibm.value(r, c) - reference.value(r, c)),
      );
  assert.equal(
    bindError,
    0,
    "Inverse bind matrices must be numerically identical",
  );
  source.doc.nodes.forEach((n, i) => {
    const b = base.doc.nodes[baseNames.indexOf(names[i])];
    assert.deepEqual(n.matrix, b.matrix, "Matrix-form defaults must match");
    for (const [key, fallback] of [
      ["translation", [0, 0, 0]],
      ["rotation", [0, 0, 0, 1]],
      ["scale", [1, 1, 1]],
    ]) {
      const a = n[key] ?? fallback,
        ref = b[key] ?? fallback;
      assert.equal(a.length, ref.length);
      a.forEach((v, j) => {
        trsError = Math.max(trsError, Math.abs(v - ref[j]));
      });
    }
  });
  assert.ok(
    trsError <= audit.epsilon,
    "Default transforms differ beyond exporter rounding",
  );
  const accessorMap = new Map(),
    viewMap = new Map();
  function accessor(index) {
    if (accessorMap.has(index)) return accessorMap.get(index);
    const a = structuredClone(source.doc.accessors[index]);
    assert.equal(a.sparse, undefined);
    assert.ok(Number.isInteger(a.bufferView));
    if (!viewMap.has(a.bufferView)) {
      const view = structuredClone(source.doc.bufferViews[a.bufferView]);
      assert.equal(view.buffer, 0);
      const offset = view.byteOffset ?? 0;
      view.byteOffset = append(
        Buffer.from(source.bin.subarray(offset, offset + view.byteLength)),
      );
      viewMap.set(a.bufferView, doc.bufferViews.length);
      doc.bufferViews.push(view);
    }
    a.bufferView = viewMap.get(a.bufferView);
    const result = doc.accessors.length;
    doc.accessors.push(a);
    accessorMap.set(index, result);
    return result;
  }
  for (const animation of source.doc.animations) {
    assert.ok(!used.has(animation.name), "Duplicate clip");
    used.add(animation.name);
    const keys = new Set(
      animation.channels.map((c) => names[c.target.node] + ":" + c.target.path),
    );
    assert.equal(
      animation.channels.length,
      keys.size,
      "Duplicate animation target",
    );
    assert.equal(keys.size, baseJoints.length * 3);
    for (const joint of baseJoints)
      for (const path of ["translation", "rotation", "scale"])
        assert.ok(
          keys.has(joint + ":" + path),
          "Complete joint TRS tracks required",
        );
    const target = structuredClone(animation);
    for (const sampler of target.samplers) {
      sampler.input = accessor(sampler.input);
      sampler.output = accessor(sampler.output);
    }
    for (const channel of target.channels)
      channel.target.node = baseNames.indexOf(names[channel.target.node]);
    doc.animations.push(target);
    const times = animation.samplers.map((s) => source.decoded[s.input]);
    audit.clips.push({
      name: animation.name,
      source: source.path,
      start: Math.min(...times.map((a) => a.value(0))),
      end: Math.max(...times.map((a) => a.value(a.count - 1))),
      channels: animation.channels.length,
      rawSamplerBytesPreserved: true,
    });
  }
  audit.sources.push({
    path: source.path,
    sha256: source.sha256,
    bytes: source.raw.length,
    joints: baseJoints,
    bindError,
    maxDefaultTrsError: trsError,
  });
}
assert.deepEqual(
  [...used].sort(),
  [
    "Pose_Check",
    "Run",
    "Jump",
    "Dash",
    "DashToIdle",
    "Idle",
    "DashToFall",
    "AirLand",
  ].sort(),
);
doc.buffers = [{ byteLength: length }];
doc.asset.extras = {
  ...doc.asset.extras,
  reviewOnly: true,
  origin: "Recovered source motion library; independent review pending",
};
function pad(bytes, fill = 0) {
  return Buffer.concat([
    bytes,
    Buffer.alloc((4 - (bytes.length % 4)) % 4, fill),
  ]);
}
const json = pad(Buffer.from(JSON.stringify(doc)), 32),
  bin = pad(Buffer.concat(pieces));
const bytes = Buffer.alloc(12 + 8 + json.length + 8 + bin.length);
bytes.writeUInt32LE(0x46546c67);
bytes.writeUInt32LE(2, 4);
bytes.writeUInt32LE(bytes.length, 8);
bytes.writeUInt32LE(json.length, 12);
bytes.writeUInt32LE(0x4e4f534a, 16);
json.copy(bytes, 20);
bytes.writeUInt32LE(bin.length, 20 + json.length);
bytes.writeUInt32LE(0x004e4942, 24 + json.length);
bin.copy(bytes, 28 + json.length);
audit.output = {
  file: "Unit-K-Motion-Library-draft.glb",
  ...inspectGlb(bytes),
};
for (const source of sources)
  assert.equal(
    sha(readFileSync(join(repo, source.path))),
    source.sha256,
    "Source modified",
  );
mkdirSync(out, { recursive: true });
writeFileSync(join(out, audit.output.file), bytes);
writeFileSync(
  join(out, "assembly-audit.json"),
  JSON.stringify(audit, null, 2) + "\n",
);
console.log(
  JSON.stringify({
    status: audit.status,
    stats: audit.output.stats,
    sha256: audit.output.sha256,
  }),
);
