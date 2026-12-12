/** ST77 fresh studio_qa. REPO PACKET FRESH_EXTERNAL_OUT.
 * Independent GLB parser and evidence checks. Browser setup follows the small
 * build/serve/close pattern of frozen QA76 review-inspection.mjs, not Worker tests.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { readFile, writeFile, mkdir, realpath, lstat } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const [repoArg, packetArg, outArg] = process.argv.slice(2);
assert(repoArg && packetArg && outArg, "REPO PACKET FRESH_EXTERNAL_OUT");
const repo = await realpath(repoArg),
  packet = await realpath(packetArg),
  out = resolve(outArg);
assert(
  out !== "/" &&
    out !== repo &&
    !out.startsWith(repo + "/") &&
    !repo.startsWith(out + "/") &&
    out !== packet &&
    !out.startsWith(packet + "/"),
);
for (let p = out; ; p = dirname(p)) {
  try {
    const s = await lstat(p);
    assert(s.isDirectory() && !s.isSymbolicLink());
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
await mkdir(out);
const sha = (b) => createHash("sha256").update(b).digest("hex"),
  load = async (p) => JSON.parse(await readFile(p, "utf8"));
const groups = [],
  pass = (id, detail) => groups.push({ id, status: "PASS", detail });
const pins = await load(join(packet, "input-pins.json")),
  findings = await load(join(packet, "findings.json")),
  capture = await load(join(packet, "capture-report.json")),
  inv = await load(join(packet, "glb-inventory.json"));
assert.equal(pins.baseCommit, "ff92f5219bb42062430d76031bb73011802044d6");
assert.equal(findings.baseCommit, pins.baseCommit);
assert.equal(capture.baseCommit, pins.baseCommit);
const packetFiles = {};
for (const line of (await readFile(join(packet, "SHA256SUMS"), "utf8"))
  .trim()
  .split("\n")) {
  const [hash, rel] = line.split(/\s{2}/);
  assert(rel && !rel.includes("..") && !rel.startsWith("/"));
  assert.equal(sha(await readFile(join(packet, rel))), hash, rel);
  packetFiles[rel] = hash;
}
packetFiles["SHA256SUMS"] = sha(await readFile(join(packet, "SHA256SUMS")));
assert.equal(Object.keys(packetFiles).length, 16);
for (const [rel, hash] of Object.entries(pins.repoFiles)) {
  assert.equal(sha(await readFile(join(repo, rel))), hash, rel);
  if (!rel.startsWith("game/node_modules/"))
    assert.equal(
      sha(
        execFileSync("git", ["show", `${pins.baseCommit}:${rel}`], {
          cwd: repo,
          maxBuffer: 32 * 1024 * 1024,
        }),
      ),
      hash,
      "Git-base source pin: " + rel,
    );
}
for (const [rel, hash] of Object.entries(pins.packetScripts))
  assert.equal(sha(await readFile(join(packet, rel))), hash, rel);
assert.equal(
  sha(
    execFileSync(
      "git",
      ["show", `${pins.baseCommit}:canvas/documents/unit-k-production.md`],
      { cwd: repo, maxBuffer: 32 * 1024 * 1024 },
    ),
  ),
  pins.canonicalDocumentAtBaseSha256,
);
const inputPins = {
  baseCommit: pins.baseCommit,
  packetFiles,
  repoFiles: pins.repoFiles,
  canonicalDocumentAtBaseSha256: pins.canonicalDocumentAtBaseSha256,
  reviewerRunnerSha256: sha(await readFile(fileURLToPath(import.meta.url))),
  boilerplateProvenance:
    "QA76 review-inspection.mjs build/serve/close shape; independent new parser/checks and visual claim review; Worker runner not acceptance",
};
await writeFile(
  join(out, "input-pins.json"),
  JSON.stringify(inputPins, null, 2) + "\n",
);
pass("packet-and-source-pins", {
  packetFiles: 16,
  repoFiles: Object.keys(pins.repoFiles).length,
  packetScripts: Object.keys(pins.packetScripts).length,
  canonicalGitBase: pins.baseCommit,
});
assert.equal(findings.status, "DRAFT_OBSERVATION_NOT_APPROVAL");
assert.equal(findings.humanFeedbackCollected, false);
assert.equal(findings.modelArtAccepted, false);
assert.equal(findings.profileWinnerSelected, false);
assert.equal(findings.g1, "OPEN_NOT_ACCEPTED");
assert.equal(findings.findings.length, 8);
assert.equal(
  findings.findings.filter((f) => f.status === "DRAFT_OBSERVATION_NOT_APPROVAL")
    .length,
  6,
);
assert.equal(
  findings.findings.filter((f) => f.status === "NOT_VERIFIED").length,
  2,
);
assert.equal(new Set(findings.findings.map((f) => f.id)).size, 8);
for (const f of findings.findings) {
  assert(f.id && f.title && f.author === "AI_WORKER_DRAFT_NOT_HUMAN_FEEDBACK");
  assert(
    f.visibleObservation &&
      f.draftInterpretationOrQuestion &&
      f.observationConfidence &&
      f.nextReviewAction &&
      f.limits.length,
  );
  assert.equal(f.artAcceptance, "NOT_VERIFIED");
  for (const ref of f.references) {
    assert(ref.region);
    assert.equal(sha(await readFile(join(repo, ref.path))), ref.sha256);
  }
  for (const ev of f.renderEvidence) {
    assert.equal(sha(await readFile(join(packet, ev.path))), ev.sha256);
    assert.equal(ev.frame, 0);
    assert.equal(ev.zoom, 1);
    assert(ev.region);
  }
}
for (const name of ["README.md", "findings.md"]) {
  const text = await readFile(join(packet, name), "utf8");
  for (const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const href = match[1];
    if (!/^(https?:|#)/.test(href)) await lstat(resolve(packet, href));
  }
}
pass("finding-schema-references-and-links", {
  records: 8,
  draftObservations: 6,
  notVerifiedRecords: 2,
  humanApprovals: 0,
  allRefsHashed: true,
  localMarkdownLinksExist: true,
});
const expectedIds = [
  "front-z-plus",
  "back-z-minus",
  "side-x-plus",
  "side-x-minus",
  "helmet-detail",
  "cannon-detail",
];
assert.deepEqual(
  capture.reports.map((r) => r.id),
  expectedIds,
);
assert.deepEqual(capture.errors, []);
assert.deepEqual(capture.externalRequests, []);
assert.deepEqual(capture.viewport, {
  width: 1280,
  height: 800,
  deviceScaleFactor: 1,
  fullPage: true,
});
const frozen = (
  await load(join(repo, "04-Dev-Plan/qa/ST-22-76/media/capture-report.json"))
).reports[0].snapshot;
for (const r of capture.reports) {
  const png = await readFile(join(packet, r.file));
  assert.equal(sha(png), r.pngSha256);
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.equal(png.readUInt32BE(16), 1280);
  assert(png.readUInt32BE(20) >= 800);
  assert.equal(r.frame, 0);
  assert.equal(r.timeSeconds, 0);
  assert.equal(r.scenario, "manual-pause-fx");
  assert.equal(r.transportPlaying, false);
  assert.equal(r.guidesEnabled, false);
  assert.equal(r.view.presetId, r.id);
  assert.equal(r.view.zoom, 1);
  assert.deepEqual(r.panels[0].camera, r.panels[1].camera);
  assert.equal(r.resources.liveMixers, 4);
  assert.equal(r.resources.liveCharacterRigs, 2);
  assert(r.resources.sourceUnchanged && r.resources.materialIsolation);
  for (let i = 0; i < 2; i++) {
    const p = r.panels[i],
      old = frozen.panels[i];
    assert.equal(p.rawPoseSha256, sha(Buffer.from(JSON.stringify(old.raw))));
    assert.equal(
      p.receiptSha256,
      sha(Buffer.from(JSON.stringify(old.receipt))),
    );
    assert.equal(p.observerSha256, sha(Buffer.from(JSON.stringify(old.aim))));
    assert.equal(p.actions[0].time, 0.12);
    assert.equal(p.characterMixerTime, 0);
    assert.equal(p.effectMixerTime, 0);
    assert.equal(p.shotActive, false);
    assert.equal(p.burstVisible, false);
  }
}
pass("six-capture-metadata-and-frozen-pose", {
  views: 6,
  frame: 0,
  sourceRunPhase: 0.12,
  pairedCameras: true,
  exactFrozenPoseClockObserver: true,
  pngHeadersAndHashes: true,
});
// Own GLB v2 JSON/BIN extraction and Float32 input accessor decoding.
const glb = await readFile(join(repo, inv.source.path));
assert.equal(sha(glb), inv.source.sha256);
assert.equal(glb.length, inv.source.bytes);
assert.equal(inv.glbVersion, 2);
assert.equal(inv.embeddedBufferCount, 1);
assert.equal(inv.positionVerticesAcrossPrimitives, 6832);
assert.equal(inv.triangleCount, 3626);
assert.equal(inv.totalClipCount, 11);
assert.equal(inv.textureCount, 0);
assert.equal(inv.imageCount, 0);
assert.equal(inv.socket.rawNode, "Muzzle");
assert.equal(inv.socket.rawParent, "Forearm.R");
assert.equal(inv.socket.loaderNode, "Muzzle");
assert.equal(inv.socket.loaderParent, "ForearmR");
assert.equal(inv.socket.sourceAxisAnnotation.axis, "+Y_LOCAL");
assert.equal(
  sha(await readFile(join(repo, inv.socket.sourceAxisAnnotation.relative))),
  inv.socket.sourceAxisAnnotation.sha256,
);
assert.equal(glb.readUInt32LE(0), 0x46546c67);
assert.equal(glb.readUInt32LE(4), 2);
assert.equal(glb.readUInt32LE(8), glb.length);
let gltf, bin;
for (let off = 12; off < glb.length;) {
  const len = glb.readUInt32LE(off),
    type = glb.readUInt32LE(off + 4),
    b = glb.subarray(off + 8, off + 8 + len);
  if (type === 0x4e4f534a) gltf = JSON.parse(b.toString());
  if (type === 0x004e4942) bin = b;
  off += len + 8;
}
assert(gltf && bin);
const primitives = gltf.meshes.flatMap((m, mi) =>
  m.primitives.map((p, pi) => ({
    meshIndex: mi,
    primitiveIndex: pi,
    mode: p.mode ?? 4,
    positionVertices: gltf.accessors[p.attributes.POSITION].count,
    indexCount: gltf.accessors[p.indices].count,
    triangleCount: gltf.accessors[p.indices].count / 3,
    materialIndex: p.material,
  })),
);
assert.deepEqual(primitives, inv.primitives);
assert.equal(gltf.meshes.length, inv.rawGltfMeshCount);
assert.equal(primitives.length, inv.rawPrimitiveCount);
assert.equal(
  primitives.reduce((n, p) => n + p.positionVertices, 0),
  6832,
);
assert.equal(
  primitives.reduce((n, p) => n + p.triangleCount, 0),
  3626,
);
const parent = new Map();
gltf.nodes.forEach((n, i) =>
  (n.children ?? []).forEach((c) => {
    assert(!parent.has(c));
    parent.set(c, i);
  }),
);
const muzzle = gltf.nodes.findIndex((n) => n.name === "Muzzle");
assert.equal(gltf.nodes[parent.get(muzzle)].name, "Forearm.R");
assert.deepEqual(gltf.nodes[muzzle].translation, inv.socket.rawTranslation);
assert.equal(gltf.nodes.length, inv.rawNodeCount);
const joints = gltf.skins[0].joints.map((i) => gltf.nodes[i].name);
assert.equal(joints.length, 13);
assert.deepEqual(joints, inv.skinJointNamesRaw);
function times(ai) {
  const a = gltf.accessors[ai],
    v = gltf.bufferViews[a.bufferView];
  assert.equal(a.componentType, 5126);
  assert.equal(a.type, "SCALAR");
  return Array.from({ length: a.count }, (_, i) =>
    bin.readFloatLE(
      (v.byteOffset ?? 0) + (a.byteOffset ?? 0) + i * (v.byteStride ?? 4),
    ),
  );
}
const clips = gltf.animations.map((a) => {
  const ts = a.samplers.flatMap((s) => times(s.input));
  return {
    name: a.name,
    durationSeconds: Math.max(...ts),
    firstKeySeconds: Math.min(...ts),
    channels: a.channels.length,
    samplers: a.samplers.length,
    targetPaths: [...new Set(a.channels.map((c) => c.target.path))].sort(),
    targetNodeNames: [
      ...new Set(a.channels.map((c) => gltf.nodes[c.target.node].name)),
    ].sort(),
  };
});
assert.deepEqual(clips, inv.clips);
assert.equal(clips.length, 11);
const runtime = ["Idle", "Run", "Jump", "Fall", "Land", "Dash", "Shoot"];
assert(runtime.every((n) => clips.some((c) => c.name === n)));
assert.deepEqual(inv.requiredRuntimeNamesReference.names, runtime);
assert.deepEqual(inv.requiredRuntimeNamesReference.missing, []);
assert.deepEqual(inv.requiredRuntimeNamesReference.present, runtime);
assert.equal((gltf.images ?? []).length, 0);
assert.equal((gltf.textures ?? []).length, 0);
const mats = gltf.materials.map((m, index) => ({
  index,
  name: m.name,
  pbrMetallicRoughness: m.pbrMetallicRoughness ?? {},
  emissiveFactor: m.emissiveFactor ?? [0, 0, 0],
  extensions: m.extensions ?? {},
}));
assert.deepEqual(mats, inv.materials);
assert.equal(mats.length, 6);
const independentInventory = {
  rawMeshes: gltf.meshes.length,
  rawPrimitives: primitives.length,
  vertices: 6832,
  triangles: 3626,
  rawJointNames: joints,
  rawMuzzleParent: gltf.nodes[parent.get(muzzle)].name,
  clipNames: clips.map((c) => c.name),
  durations: clips.map((c) => [c.name, c.durationSeconds]),
  runtimeNamesPresent: runtime,
  materials: mats,
  textures: 0,
  images: 0,
  basis:
    "Own GLB v2 JSON/BIN parser and actual Float32 sampler input data; no Worker inventory function imported",
};
await writeFile(
  join(out, "independent-inventory.json"),
  JSON.stringify(independentInventory, null, 2) + "\n",
);
pass("independent-binary-glb-inventory", {
  rawMeshes: 1,
  rawPrimitives: 6,
  vertices: 6832,
  triangles: 3626,
  joints: 13,
  clips: 11,
  runtimeNames: 7,
  materials: 6,
  images: 0,
  textures: 0,
  durationsAndMaterialFactorsExact: true,
});
const req = createRequire(join(repo, "game/package.json"));
const { GLTFLoader } = await import(
  pathToFileURL(req.resolve("three/examples/jsm/loaders/GLTFLoader.js"))
);
const loaded = await new GLTFLoader().parseAsync(
  glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength),
  "",
);
const skinned = [],
  bones = [];
loaded.scene.traverse((n) => {
  if (n.isSkinnedMesh)
    skinned.push({
      name: n.name,
      vertices: n.geometry.attributes.position.count,
      skeletonJointCount: n.skeleton.bones.length,
    });
  if (n.isBone) bones.push(n.name);
});
assert.deepEqual(skinned, inv.loaderSkinnedMeshes);
assert.deepEqual(bones, inv.loaderBoneNamesSanitized);
assert.equal(loaded.scene.getObjectByName("Muzzle").parent.name, "ForearmR");
assert.deepEqual(
  loaded.animations.map((a) => [a.name, a.duration, a.tracks.length]),
  clips.map((c) => [c.name, c.durationSeconds, c.channels]),
);
pass("independent-gltfloader-units-and-names", {
  loadedSkinnedMeshes: skinned.length,
  bones: bones.length,
  sanitizedMuzzleParent: "ForearmR",
  allClipNamesDurationsTracksExact: true,
  rawAndLoadedUnitsKeptDistinct: true,
});
const product = join(
  repo,
  "05-Assets/prototype-3d/review/kai-unit-k/bridge-inspection-room",
);
const buildLog = execFileSync(
  process.execPath,
  [join(product, "build-review-room.mjs"), repo, join(out, "build")],
  { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
);
await writeFile(join(out, "build-log.txt"), buildLog);
assert.deepEqual(
  await load(join(out, "build/site/provenance.json")),
  capture.sourceManifest,
);
const { chromium } = req("playwright");
const server = spawn(
  process.execPath,
  [join(product, "serve-review-room.mjs"), join(out, "build/site")],
  { stdio: ["ignore", "pipe", "pipe"] },
);
let browser;
const errors = [],
  external = [];
const selected = [];
try {
  const port = await new Promise((res, rej) => {
    let raw = "";
    server.stdout.on("data", (b) => {
      raw += b;
      try {
        res(JSON.parse(raw.split("\n")[0]).port);
      } catch {}
    });
    server.on("error", rej);
    server.on("exit", (c) => rej(Error("Server exit " + c)));
  });
  browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    headless: true,
    args: ["--no-sandbox"],
  });
  assert.equal(browser.version(), capture.tools.chromium);
  assert.equal(process.version, capture.tools.node);
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400)
      errors.push("HTTP " + r.status() + " " + new URL(r.url()).pathname);
  });
  page.on("request", (r) => {
    if (!r.url().startsWith(`http://127.0.0.1:${port}/`))
      external.push(r.url());
  });
  await page.goto(`http://127.0.0.1:${port}/?debug=1`);
  await page.waitForFunction(() => window.reviewRoomReady);
  for (const id of ["front-z-plus", "helmet-detail", "cannon-detail"]) {
    await page.locator("#view").selectOption(id);
    const s = await page.evaluate(() => window.reviewRoom.inspect()),
      record = capture.reports.find((r) => r.id === id);
    assert.equal(s.frame, 0);
    assert.equal(s.view.presetId, id);
    assert.equal(s.view.zoom, 1);
    assert(!s.guidesEnabled && !s.transportPlaying);
    assert.deepEqual(s.panels[0].camera, s.panels[1].camera);
    for (let i = 0; i < 2; i++) {
      assert.deepEqual(s.panels[i].receipt, frozen.panels[i].receipt);
      assert.deepEqual(s.panels[i].raw, frozen.panels[i].raw);
      assert.deepEqual(s.panels[i].aim, frozen.panels[i].aim);
      assert.deepEqual(s.panels[i].camera, record.panels[i].camera);
    }
    const name = "fresh-" + id + ".png";
    await page.screenshot({ path: join(out, name), fullPage: true });
    const pngHash = sha(await readFile(join(out, name)));
    assert.equal(
      pngHash,
      record.pngSha256,
      "Same-environment source capture differs: " + id,
    );
    selected.push({
      id,
      pngSha256: pngHash,
      sourceImageByteIdentical: true,
      view: s.view,
      panels: s.panels.map((p) => ({
        camera: p.camera,
        receipt: p.receipt,
        raw: p.raw,
        aim: p.aim,
      })),
      resources: s.resources,
    });
  }
  await writeFile(
    join(out, "fresh-selected-snapshots.json"),
    JSON.stringify(selected, null, 2) + "\n",
  );
  pass("fresh-independent-three-view-build", {
    views: 3,
    actualUiSelector: true,
    exactFrozenPoseClockObserverCamera: true,
    sameEnvironmentPngByteMatches: 3,
  });
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.waitForFunction(() => window.reviewRoomReady);
  assert.equal(
    await page.evaluate(() => typeof window.reviewRoom),
    "undefined",
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await context.close();
  pass("normal-mode-console-and-network", {
    normalDebugAbsent: true,
    consolePageErrors: 0,
    externalRequests: 0,
    allObservedRequestsLocal: true,
  });
} finally {
  await browser?.close();
  server.kill("SIGTERM");
  if (server.exitCode === null) await once(server, "exit");
}
for (const [rel, hash] of Object.entries(pins.repoFiles)) {
  assert.equal(sha(await readFile(join(repo, rel))), hash, rel);
  if (!rel.startsWith("game/node_modules/"))
    assert.equal(
      sha(
        execFileSync("git", ["show", `${pins.baseCommit}:${rel}`], {
          cwd: repo,
          maxBuffer: 32 * 1024 * 1024,
        }),
      ),
      hash,
      "Git-base source pin: " + rel,
    );
}
for (const [rel, hash] of Object.entries(packetFiles))
  assert.equal(sha(await readFile(join(packet, rel))), hash, rel);
pass("post-run-source-and-packet-immutability", {
  packetFiles: 16,
  repoFiles: Object.keys(pins.repoFiles).length,
  browserServerClosed: true,
});
const report = {
  story: "ST-22-77",
  status: "PASS_FINITE_EVIDENCE_TECHNICAL_REVIEW_NOT_ART_APPROVAL",
  baseCommit: pins.baseCommit,
  groups,
  counts: { PASS: groups.length, NEEDS_WORK: 0, NOT_VERIFIED: 2 },
  notVerified: [
    "Human art/mesh/skin/animation quality/naturalness/contact/target/profile/runtime/performance/G1 acceptance",
    "Realphone/browsercoverage and provider/login/credit/job status",
  ],
  errors,
  externalRequests: external,
  limits: [
    "Technical source/capture/inventory verification does not approve the8 draft findings as final art decisions",
    "Visual observation record is separate;6 DRAFT observations+2 NOT_VERIFIED records remain in packet",
    "No Worker capture or inventory runner used as independent acceptance oracle",
    "Three selected images reproduce exactly only in current pinned environment;different raster/GPU can differ",
  ],
};
await writeFile(
  join(out, "report.json"),
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify({ status: report.status, counts: report.counts }));
