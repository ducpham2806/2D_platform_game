/** ST78 read-only Idle@0 evidence capture. Reuses the fresh-output guard pattern from frozen ST77. REPO FRESH_EXTERNAL_OUT */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFile, writeFile, mkdir, lstat, realpath } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve, join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import http from "node:http";
const [repoArg, outArg] = process.argv.slice(2);
assert(repoArg && outArg, "REPO FRESH_EXTERNAL_OUT");
const repo = await realpath(resolve(repoArg)),
  out = resolve(outArg),
  own = dirname(fileURLToPath(import.meta.url));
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
const sha = (b) => createHash("sha256").update(b).digest("hex"),
  pins = JSON.parse(await readFile(join(own, "input-pins.json"), "utf8"));
async function checkPins() {
  for (const [rel, hash] of Object.entries(pins.repoFiles))
    assert.equal(sha(await readFile(join(repo, rel))), hash, rel);
  for (const [rel, hash] of Object.entries(pins.packetScripts))
    assert.equal(sha(await readFile(join(own, rel))), hash, rel);
  const doc = execFileSync(
    "git",
    ["show", `${pins.baseCommit}:canvas/documents/unit-k-production.md`],
    { cwd: repo, maxBuffer: 16 * 1024 * 1024 },
  );
  assert.equal(sha(doc), pins.canonicalDocumentAtBaseSha256);
}
await checkPins();
const modelPath =
    "05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb",
  bytes = await readFile(join(repo, modelPath));
assert.equal(
  sha(bytes),
  "c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971",
);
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
const widths = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function acc(i) {
  const a = gltf.accessors[i],
    b = gltf.bufferViews[a.bufferView];
  assert.equal(a.componentType, 5126);
  assert(!a.sparse);
  const n = widths[a.type],
    start = (b.byteOffset ?? 0) + (a.byteOffset ?? 0),
    stride = b.byteStride ?? 4 * n;
  return Array.from({ length: a.count }, (_, j) =>
    Array.from({ length: n }, (_, k) =>
      bin.readFloatLE(start + j * stride + k * 4),
    ),
  );
}
const clips = gltf.animations.filter((a) => a.name === "Idle");
assert.equal(clips.length, 1);
const idle = clips[0];
assert.equal(idle.channels.length, 39);
const overrides = {},
  channelRows = [];
for (const c of idle.channels) {
  const s = idle.samplers[c.sampler],
    times = acc(s.input).flat(),
    values = acc(s.output);
  assert.equal(times[0], 0);
  const index = s.interpolation === "CUBICSPLINE" ? 1 : 0;
  assert(
    ["LINEAR", "STEP", "CUBICSPLINE"].includes(s.interpolation ?? "LINEAR"),
  );
  overrides[c.target.node] ??= {};
  overrides[c.target.node][c.target.path] = values[index];
  channelRows.push({
    rawNode: gltf.nodes[c.target.node].name,
    nodeIndex: c.target.node,
    path: c.target.path,
    firstTime: times[0],
    firstValue: values[index],
    interpolation: s.interpolation ?? "LINEAR",
  });
}
const jointIndices = gltf.skins[0].joints,
  forearmLeftIndex = gltf.nodes.findIndex((n) => n.name === "Forearm.L"),
  muzzleIndex = gltf.nodes.findIndex((n) => n.name === "Muzzle");
assert.equal(jointIndices.length, 13);
assert(forearmLeftIndex >= 0 && muzzleIndex >= 0);
const req = createRequire(join(repo, "game/package.json")),
  T = req("three"),
  { chromium } = req("playwright");
assert.equal(T.REVISION, "170");
const parents = new Map();
gltf.nodes.forEach((n, i) =>
  (n.children ?? []).forEach((c) => {
    assert(!parents.has(c));
    parents.set(c, i);
  }),
);
const worlds = new Map();
function world(i) {
  if (worlds.has(i)) return worlds.get(i);
  const n = gltf.nodes[i],
    o = overrides[i] ?? {},
    local = n.matrix
      ? new T.Matrix4().fromArray(n.matrix)
      : new T.Matrix4().compose(
          new T.Vector3().fromArray(
            o.translation ?? n.translation ?? [0, 0, 0],
          ),
          new T.Quaternion().fromArray(
            o.rotation ?? n.rotation ?? [0, 0, 0, 1],
          ),
          new T.Vector3().fromArray(o.scale ?? n.scale ?? [1, 1, 1]),
        );
  const result = parents.has(i)
    ? world(parents.get(i)).clone().multiply(local)
    : local;
  worlds.set(i, result);
  return result;
}
const expected = {};
for (const i of [...jointIndices, muzzleIndex]) {
  const n = gltf.nodes[i],
    o = overrides[i] ?? {};
  expected[n.name] = {
    position: o.translation ?? n.translation ?? [0, 0, 0],
    quaternion: o.rotation ?? n.rotation ?? [0, 0, 0, 1],
    scale: o.scale ?? n.scale ?? [1, 1, 1],
    matrixWorld: world(i).toArray(),
  };
}
await mkdir(out);
await mkdir(join(out, "captures"));
await mkdir(join(out, "_probe"));
await writeFile(
  join(out, "_probe/probe.mjs"),
  await readFile(join(own, "probe.mjs")),
);
await writeFile(
  join(out, "_probe/source-data.json"),
  JSON.stringify({
    jointIndices,
    forearmLeftIndex,
    muzzleIndex,
    rawNodes: gltf.nodes,
  }),
);
await writeFile(
  join(out, "_probe/index.html"),
  '<!doctype html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Unit-K Idle@0 DRAFT evidence</title><style>*{box-sizing:border-box}body{margin:0;background:#07181e;color:#dcecf0;font:14px system-ui,sans-serif}header{height:96px;padding:12px 20px;border-bottom:1px solid #315660}h1{font-size:21px;margin:0 0 5px}p{margin:3px 0;font-size:12px;line-height:17px}#stage{height:calc(100vh - 96px)}canvas{display:block;width:100%;height:100%}</style><script type="importmap">{"imports":{"three":"/vendor/three/build/three.module.js","three/addons/":"/vendor/three/examples/jsm/"}}</script></head><body><header><h1>Unit-K · source Idle@0 · DRAFT</h1><p>Clip gốc Idle tại 0 s; không xác minh neutral/T-pose/bind pose, chất lượng art hoặc G1.</p><p id="view">Đang tải nguồn đã ghim…</p></header><main id="stage"></main><script type="module" src="/probe.mjs"></script></body></html>',
);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".glb": "model/gltf-binary",
};
const server = http.createServer(async (req, res) => {
  try {
    assert.equal(req.method, "GET");
    const path = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    let data;
    if (path === "/model.glb") data = bytes;
    else {
      const base = path.startsWith("/vendor/three/")
        ? join(repo, "game/node_modules/three")
        : join(out, "_probe");
      const rel = path.startsWith("/vendor/three/")
        ? path.slice("/vendor/three/".length)
        : path === "/"
          ? "index.html"
          : path.slice(1);
      const target = resolve(base, rel);
      assert(target.startsWith(base + "/"));
      data = await readFile(target);
    }
    res.writeHead(200, {
      "content-type":
        types[extname(path === "/" ? ".html" : path)] ??
        "text/html; charset=utf-8",
      "cache-control": "no-store",
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
});
await new Promise((res) => server.listen(0, "127.0.0.1", res));
let browser;
try {
  const port = server.address().port;
  browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    headless: true,
    args: ["--no-sandbox"],
  });
  const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1,
    }),
    page = await context.newPage(),
    errors = [],
    external = [],
    requests = new Set();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400)
      errors.push("HTTP" + r.status() + " " + new URL(r.url()).pathname);
  });
  page.on("request", (r) => {
    if (!r.url().startsWith(`http://127.0.0.1:${port}/`))
      external.push(r.url());
    else requests.add(new URL(r.url()).pathname);
  });
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.waitForFunction(() => window.idleProbe78Ready);
  const pose = await page.evaluate(() => window.idleProbe78.inspect()),
    framing = await page.evaluate(() => window.idleProbe78.framing());
  assert.equal(pose.clip, "Idle");
  assert.equal(pose.globalMixerTime, 0);
  assert.equal(pose.action.time, 0);
  assert.equal(pose.action.effectiveWeight, 1);
  assert.equal(pose.resources.liveMixers, 1);
  assert.equal(pose.resources.mixerCachedActions, 1);
  assert.equal(pose.resources.mixerActiveActions, 1);
  assert(pose.sourceUnchanged);
  const residual = { positionM: 0, quaternion: 0, scale: 0, worldMatrix: 0 };
  for (const [name, e] of Object.entries(expected)) {
    const actual = pose.rawNodes[name];
    assert(actual, name);
    for (const key of ["position", "quaternion", "scale", "matrixWorld"]) {
      const diff = Math.max(
          ...actual[key].map((v, i) => Math.abs(v - e[key][i])),
        ),
        dest = {
          position: "positionM",
          quaternion: "quaternion",
          scale: "scale",
          matrixWorld: "worldMatrix",
        }[key];
      residual[dest] = Math.max(residual[dest], diff);
      assert(diff <= 1e-7, `${name}.${key} residual ${diff}`);
    }
  }
  const reports = [];
  for (const v of framing.views) {
    const s = await page.evaluate((id) => window.idleProbe78.draw(id), v.id);
    assert.deepEqual(s.pose, pose);
    assert(s.pose.sourceUnchanged);
    if (!v.detailCrop)
      assert.equal(s.projection.body.inside, s.projection.body.vertices);
    else
      assert.equal(
        s.projection.lowerForearmBand.inside,
        s.projection.lowerForearmBand.vertices,
      );
    const file = "captures/" + v.id + ".png";
    await page.screenshot({ path: join(out, file), fullPage: true });
    reports.push({
      id: v.id,
      file,
      pngSha256: sha(await readFile(join(out, file))),
      ...s,
    });
  }
  await page.waitForTimeout(200);
  assert.deepEqual(
    await page.evaluate(() => window.idleProbe78.inspect()),
    pose,
  );
  const disposed = await page.evaluate(() => window.idleProbe78.dispose());
  assert.equal(disposed.liveMixers, 0);
  assert.equal(disposed.cachedActionsAfterUncache, 0);
  assert(disposed.sourceUnchanged);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await context.close();
  await checkPins();
  const sourceReport = {
    schema: "ST78_NATIVE_IDLE0_POSE_V1",
    status: "SOURCE_POSE_VERIFIED_NOT_ART_APPROVAL",
    baseCommit: pins.baseCommit,
    source: { path: modelPath, sha256: sha(bytes) },
    poseSemantics:
      "Native Idle clip authored time0; not verified neutral/T-pose/bind pose",
    idle: {
      durationSeconds: pose.action.duration,
      channels: channelRows,
      sourceEndpointResidual: residual,
      numericalReconstructionTolerance: 1e-7,
      toleranceIsNotArtCriterion: true,
    },
    runtimePose: pose,
    expectedRawEndpoint: expected,
    disposal: disposed,
    sourceFilesUnchanged: true,
    limits: [
      "Static authored sample only; not animation quality/contact/rootdrift/human/G1",
      "Source template/scene resources remain until page close; no total-memory-rigs/GPU/GC/performance claim",
    ],
  };
  await writeFile(
    join(out, "pose-report.json"),
    JSON.stringify(sourceReport, null, 2) + "\n",
  );
  await writeFile(
    join(out, "framing-report.json"),
    JSON.stringify(
      {
        schema: "ST78_IDLE0_FRAMING_V1",
        status: "FINITE_VIEW_AID_NOT_ART_APPROVAL",
        framing,
        reports: reports.map((r) => ({
          id: r.id,
          view: r.view,
          camera: r.camera,
          viewport: r.viewport,
          projection: r.projection,
        })),
        limits: [
          "WorldY lower Forearm.L band is camera-framing heuristic, not anatomical segmentation",
          "Inside frustum does not prove unoccluded fingers",
          "Detail views intentionally crop body; no allpose guarantee",
        ],
      },
      null,
      2,
    ) + "\n",
  );
  await writeFile(
    join(out, "capture-report.json"),
    JSON.stringify(
      {
        schema: "ST78_CAPTURE_PROVENANCE_V1",
        status: "CAPTURE_SELF_CHECKED_NOT_HUMAN_ART_APPROVAL",
        baseCommit: pins.baseCommit,
        pose: "NativeIdle@0",
        viewport: {
          width: 1280,
          height: 800,
          deviceScaleFactor: 1,
          fullPage: true,
        },
        sourceUnchanged: true,
        oneOwnedRenderedRigOneMixer: true,
        noFX: true,
        errors,
        externalRequests: external,
        requestPaths: [...requests].sort(),
        tools: {
          node: process.version,
          chromium: browser.version(),
          three: T.REVISION,
        },
        reports: reports.map((r) => ({
          id: r.id,
          file: r.file,
          pngSha256: r.pngSha256,
          poseSha256: sha(Buffer.from(JSON.stringify(r.pose))),
          camera: r.camera,
          viewport: r.viewport,
        })),
        modelArtAccepted: false,
        humanFeedbackCollected: false,
        g1: "OPEN_NOT_ACCEPTED",
      },
      null,
      2,
    ) + "\n",
  );
  console.log(
    JSON.stringify({
      captures: reports.length,
      residual,
      errors: errors.length,
      status: "IDLE0_EVIDENCE_DRAFT",
    }),
  );
} finally {
  await browser?.close();
  await new Promise((res) => server.close(res));
}
