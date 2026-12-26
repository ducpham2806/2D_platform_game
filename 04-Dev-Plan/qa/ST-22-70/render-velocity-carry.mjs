// Review scene only. node render-velocity-carry.mjs REPO STUDY FRESH_EXTERNAL_OUTPUT [--control]
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import {
  mkdir,
  readFile,
  writeFile,
  realpath,
  lstat,
  copyFile,
} from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [repoArg, studyArg, outArg, mode] = process.argv.slice(2);
assert(!mode || mode === "--control");
assert(
  repoArg && studyArg && outArg,
  "Expected REPO STUDY FRESH_EXTERNAL_OUTPUT",
);
const repo = await realpath(resolve(repoArg));
const study = await realpath(resolve(studyArg));
const out = resolve(outArg);
assert(
  out !== "/" && out !== repo && !out.startsWith(repo + "/"),
  "External output required",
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
const hash = (data) => createHash("sha256").update(data).digest("hex");
const recipePath = join(study, "single-rig-velocity-carry-scenarios.json");
const cfg = JSON.parse(await readFile(recipePath, "utf8"));
const game = join(repo, "game");
const req = createRequire(join(game, "package.json"));
const { createServer } = await import(pathToFileURL(req.resolve("vite")));
const { chromium, devices } = req("playwright");
const paths = {
  helper:
    mode === "--control"
      ? join(repo, "05-Assets/prototype-3d/review/kai-unit-k/single-rig-pose-carry-study/single-rig-pose-carry-session.mjs")
      : join(study, "single-rig-velocity-carry-session.mjs"),
  baselineHelper: join(repo, "05-Assets/prototype-3d/review/kai-unit-k/single-rig-pose-carry-study/single-rig-pose-carry-session.mjs"),
  weightHelper: join(repo, cfg.weightHelperRelative),
  model: join(repo, cfg.sourceRelative),
  fit: join(repo, cfg.vfxRelative),
  three: join(game, "node_modules/three/build/three.module.js"),
  loader: join(game, "node_modules/three/examples/jsm/loaders/GLTFLoader.js"),
  skeleton: join(
    game,
    "node_modules/three/examples/jsm/utils/SkeletonUtils.js",
  ),
};
const inputHashes = {};
for (const [key, path] of Object.entries(paths))
  inputHashes[key] = hash(await readFile(path));
inputHashes.recipe = hash(await readFile(recipePath));
inputHashes.renderer = hash(await readFile(new URL(import.meta.url)));
assert.equal(inputHashes.model, cfg.sourceSha256);
assert.equal(inputHashes.fit, cfg.vfxSha256);
assert.equal(inputHashes.weightHelper, cfg.weightHelperSha256);
assert.equal(inputHashes.baselineHelper, "c7eaf1ba1650e020018a47f371f9be75665141cf19a1b4e4377a1bbf51694bae");
cfg.variant = mode === "--control" ? "POSE67" : "VELOCITY70_P3";
const schedule = [
  { time: 0.30, op: "shoot" },
  { time: 0.34, op: "shoot" },
  { time: 0.38, op: "shoot" },
  { time: 0.40, op: "burst" },
  { time: 0.42, op: "pause", value: true },
  { time: 0.70, op: "pause", value: false },
  { time: 0.75, op: "shoot" },
  { time: 0.76, op: "burst" },
  { time: 0.78, op: "pause", value: true },
  { time: 0.90, op: "pause", value: false },
  { time: 1.08, op: "burst" },
  { time: 1.80, op: "reset" },
  { time: 2.40, op: "dispose" },
];
const stills = {
  0: "base-run",
  11: "early-carry",
  13: "paused-carry",
  19: "paused-expired",
  23: "cut",
  25: "paused-recursive",
  34: "post-bridge",
  49: "returned-run",
  54: "retry",
  72: "disposed",
};

function checkSample(sample) {
  if (sample.receipt.carry)
    assert.ok(
      sample.receipt.carry.weight >= 0 && sample.receipt.carry.weight <= 1,
      "Carry weight must stay in [0,1]",
    );
  assert.ok(
    sample.receipt.shot.weight >= 0 && sample.receipt.shot.weight <= 1,
    "Overlay weight must stay in [0,1]",
  );
  for (const action of sample.receipt.actions)
    assert.ok(
      action.effectiveWeight >= 0 && action.effectiveWeight <= 1,
      "Character action weight must stay in [0,1]",
    );
}

async function client(T, p, config, commands) {
  const [{ GLTFLoader }, { clone }, module] = await Promise.all([
    import(p.loader),
    import(p.skeleton),
    import(p.helper),
  ]);
  const createSession =
    module.createSingleRigVelocityCarrySession ??
    module.createSingleRigPoseCarrySession;
  const loader = new GLTFLoader();
  const [gltf, fit] = await Promise.all([
    loader.loadAsync(p.model),
    loader.loadAsync(p.fit),
  ]);
  const scene = new T.Scene();
  scene.background = new T.Color("#0d2029");
  scene.add(new T.HemisphereLight(0xd5f4ff, 0x26302b, 2.5));
  const key = new T.DirectionalLight(0xfff2d6, 3);
  key.position.set(3, 5, 4);
  scene.add(key);
  const floor = new T.Mesh(
    new T.PlaneGeometry(14, 14),
    new T.MeshStandardMaterial({ color: 0x163c43, roughness: 0.9 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.025;
  scene.add(floor);
  const grid = new T.GridHelper(10, 20, 0x2b6670, 0x21444d);
  grid.position.y = -0.024;
  scene.add(grid);
  const renderer = new T.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(devicePixelRatio);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  document.body.prepend(renderer.domElement);
  const camera = new T.PerspectiveCamera(34, 1, 0.05, 40);
  camera.position.set(3.2, 2.05, 4.8);
  camera.lookAt(0, 0.87, 0);
  let session, lastFrame, cursor, nextOp, paused;
  function fresh() {
    if (session) {
      session.dispose();
      session.rootGroup.removeFromParent();
    }
    session = createSession(T, gltf, fit, config, {
      cloneSkeleton: clone,
    });
    scene.add(session.rootGroup);
    lastFrame = -1;
    cursor = 0;
    nextOp = 0;
    paused = false;
  }
  function draw() {
    renderer.setSize(innerWidth, innerHeight);
    const stageWidth = innerWidth - 224,
      height = innerHeight - 116;
    camera.aspect = stageWidth / height;
    camera.updateProjectionMatrix();
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, innerWidth, innerHeight);
    renderer.clear();
    renderer.setScissorTest(true);
    renderer.setScissor(0, 58, stageWidth, height);
    renderer.setViewport(0, 58, stageWidth, height);
    renderer.render(scene, camera);
    renderer.setScissorTest(false);
    const receipt = session.inspect();
    document.querySelector("#stats").textContent = [
      "DRAFT / REVIEW ONLY",
      config.variant + " / finite experiment",
      "Independent review pending",
      "Carry age: " + (receipt.carry?.ageSeconds.toFixed(3) ?? "--"),
      "Carry blend: " + (receipt.carry?.weight.toFixed(3) ?? "--"),
      "",
      "Base: " + (receipt.baseClip ?? "--"),
      "Shot weight: " + receipt.shot.weight.toFixed(3),
      "Shot age: " + receipt.shot.ageSeconds.toFixed(4),
      "Rig paused: " + paused,
      "Rig clock: " + (receipt.characterMixerTime?.toFixed(4) ?? "--"),
      "FX clock: " + (receipt.effectMixerTime?.toFixed(4) ?? "--"),
      "Burst: " + (receipt.burst.visible ? "ON" : "OFF"),
      "Burst local: " + receipt.burst.timeSeconds.toFixed(4),
      "",
      "Character rigs: " + receipt.resources.characterRigCount,
      "Character mixers: " + receipt.resources.characterMixerCount,
      "Effect mixers: " + receipt.resources.effectMixerCount,
      "Total mixers: " + receipt.resources.totalMixerCount,
      "",
      "Source FX duration ~0.20s",
      "Runtime cue is 0.09s",
      "No motion/art/G1 approval",
    ].join("\n");
    for (const button of document.querySelectorAll("button"))
      button.disabled = receipt.state === "disposed" && button.id !== "dispose";
    return receipt;
  }
  function tick(dt) {
    if (session.inspect().state !== "disposed") session.advance(dt, { paused });
  }
  function setFrame(index) {
    const cuts = [];
    if (index < lastFrame) fresh();
    for (let frame = lastFrame + 1; frame <= index; frame++) {
      const target = frame / 30;
      while (nextOp < commands.length && commands[nextOp].time <= target) {
        const command = commands[nextOp++];
        tick(command.time - cursor);
        cursor = command.time;
        if (command.op === "shoot") {
          const before = session.inspect();
          session.triggerShoot();
          const after = session.inspect();
          cuts.push({
            wallTime: command.time,
            before,
            after,
            muzzleJumpM: Math.hypot(
              ...before.markers.Muzzle.map(
                (v, i) => v - after.markers.Muzzle[i],
              ),
            ),
          });
        }
        if (command.op === "burst") session.triggerBurst();
        if (command.op === "pause") paused = command.value;
        if (command.op === "reset") session.reset();
        if (command.op === "dispose") session.dispose();
      }
      tick(target - cursor);
      cursor = target;
    }
    lastFrame = index;
    const receipt = draw(),
      resources = session.getOwnedResources();
    const root = resources.characterRoot;
    const boneNames = [];
    root?.traverse((node) => {
      if (node.isBone) boneNames.push(node.name);
    });
    let visibleBounds = null;
    if (root) {
      const box = new T.Box3(),
        point = new T.Vector3();
      let vertices = 0;
      root.traverseVisible((node) => {
        if (!node.isMesh) return;
        for (let i = 0; i < node.geometry.attributes.position.count; i++) {
          node.getVertexPosition(i, point).applyMatrix4(node.matrixWorld);
          box.expandByPoint(point);
          vertices++;
        }
      });
      const ndc = new T.Box3();
      for (const x of [box.min.x, box.max.x])
        for (const y of [box.min.y, box.max.y])
          for (const z of [box.min.z, box.max.z])
            ndc.expandByPoint(new T.Vector3(x, y, z).project(camera));
      visibleBounds = {
        worldMin: box.min.toArray(),
        worldMax: box.max.toArray(),
        ndcMin: ndc.min.toArray(),
        ndcMax: ndc.max.toArray(),
        vertices,
      };
    }
    const effect = resources.effectMount?.getObjectByName("UnitK_MuzzleVFX");
    const raw = root
      ? {
          characterMatrix: root.matrixWorld.toArray(),
          nodes: Object.fromEntries(
            [...new Set([...boneNames, "Muzzle"])].map((name) => {
              const node = root.getObjectByName(name);
              return [
                name,
                {
                  position: node.position.toArray(),
                  quaternion: node.quaternion.toArray(),
                  scale: node.scale.toArray(),
                  worldMatrix: node.matrixWorld.toArray(),
                },
              ];
            }),
          ),
          effectMatrix: resources.effectMount.matrixWorld.toArray(),
          effectMountVisible: resources.effectMount.visible,
          effectLocal: {
            position: effect.position.toArray(),
            quaternion: effect.quaternion.toArray(),
            scale: effect.scale.toArray(),
            visible: effect.visible,
            worldMatrix: effect.matrixWorld.toArray(),
          },
          visibleBounds,
        }
      : null;
    return { frame: index, wallTime: index / 30, paused, cuts, receipt, raw };
  }
  const act = (id, fn) =>
    (document.querySelector("#" + id).onclick = () => {
      fn();
      draw();
    });
  act("shoot", () => session.triggerShoot());
  act("burst", () => session.triggerBurst());
  act("pause", () => {
    paused = !paused;
  });
  act("step", () => tick(1 / 30));
  act("retry", () => {
    session.reset();
    paused = false;
  });
  act("dispose", () => session.dispose());
  window.singleRigFrame = setFrame;
  window.singleRigFresh = () => {
    fresh();
    return draw();
  };
  window.singleRigInspect = () => session.inspect();
  window.singleRigInfo = {
    three: T.REVISION,
    duration: 2.6,
    schedule: commands,
    clips: gltf.animations.map((c) => c.name),
  };
  fresh();
  draw();
  window.singleRigReady = true;
}

await mkdir(join(out, "frames"), { recursive: true });
const browserPaths = Object.fromEntries(
  Object.entries(paths).map(([key, path]) => [key, "/@fs" + path]),
);
const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Unit-K velocity carry review</title><style>body{margin:0;overflow:hidden;background:#0d2029;color:#e3f5f3;font:13px system-ui}canvas{display:block}header{position:absolute;top:0;left:0;right:0;padding:12px 16px;height:34px;background:#081820}#stats{position:absolute;top:66px;right:10px;width:204px;line-height:1.4;white-space:pre;font-size:12px}footer{position:absolute;left:12px;bottom:4px;display:flex;gap:6px}button{min-width:70px;height:48px;color:#e3f5f3;background:#163d44;border:1px solid #5b8b8c;border-radius:7px;font:14px system-ui}button:disabled{opacity:.45}@media(max-height:450px){#stats{font-size:10px;line-height:1.2;top:60px}header{font-size:12px}}</style></head><body><header>${cfg.variant} · UNIT-K ONE RIG / ONE FX MIXER · REVIEW ONLY<br>Pose67 vs tapered velocity70 / moving native target · finite experiment · no C1/art/G1 approval</header><aside id="stats"></aside><footer><button id="shoot">Shoot</button><button id="burst">Burst</button><button id="pause">Pause rig</button><button id="step">Step 1/30</button><button id="retry">Retry</button><button id="dispose">Dispose</button></footer><script type="module">import * as THREE from 'three';(${client.toString()})(THREE,${JSON.stringify(browserPaths)},${JSON.stringify(cfg)},${JSON.stringify(schedule)}).catch(error=>{window.singleRigError=String(error);console.error(error)});</script></body></html>`;
await writeFile(join(out, "index.html"), html);
const server = await createServer({
  configFile: false,
  root: out,
  cacheDir: join(out, ".vite"),
  resolve: { alias: { three: paths.three } },
  server: { host: "127.0.0.1", port: 0, fs: { allow: [repo, out] } },
  logLevel: "error",
});
await server.listen();
const report = {
  status: "RUNNING",
  inputHashes,
  schedule,
  scope:
    "Frozen67 pose control versus draft70 tapered angular-velocity carry, separately captured; one character rig/mixer plus one fittedFX mixer/session. Explicit sourceburst~.20s differs runtimecue.09s. Authored-time velocity diagnostic, no C1/wholeC0/art/contact/aim/runtime/performance/G1 approval.",
  variant: cfg.variant,
  independentReview: "PENDING_AT_CAPTURE",
  errors: [],
  frames: [],
  ui: [],
};
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  for (const mode of ["pc", "touch"]) {
    const context = await browser.newContext(
      mode === "touch"
        ? devices["Pixel 7 landscape"]
        : { viewport: { width: 960, height: 576 } },
    );
    const page = await context.newPage();
    page.on("pageerror", (e) => report.errors.push(String(e)));
    page.on("console", (m) => {
      if (m.type() === "error" || m.type() === "warning")
        report.errors.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400)
        report.errors.push("HTTP " + r.status() + ": " + r.url());
    });
    await page.goto(server.resolvedUrls.local[0]);
    await page.waitForFunction(
      () => window.singleRigReady || window.singleRigError,
    );
    assert.equal(await page.evaluate(() => window.singleRigError), undefined);
    if (mode === "pc") {
      for (let frame = 0; frame <= 78; frame++) {
        const sample = await page.evaluate(
          (i) => window.singleRigFrame(i),
          frame,
        );
        checkSample(sample);
        report.frames.push(sample);
        const path = join(
          out,
          "frames",
          String(frame).padStart(3, "0") + ".png",
        );
        await page.screenshot({ path });
        if (stills[frame])
          await copyFile(path, join(out, "pc-" + stills[frame] + ".png"));
      }
    } else {
      for (const frame of [23, 54]) {
        const sample = await page.evaluate(
          (i) => window.singleRigFrame(i),
          frame,
        );
        checkSample(sample);
        report.frames.push({ ...sample, mode: "touch" });
        await page.screenshot({
          path: join(out, "touch-" + stills[frame] + ".png"),
        });
      }
    }
    await page.evaluate(() => window.singleRigFresh());
    const activate = (id) =>
      mode === "touch"
        ? page.locator("#" + id).tap()
        : page.locator("#" + id).click();
    await activate("step");
    const running = await page.evaluate(() => window.singleRigInspect());
    assert.equal(running.baseClip, "Run");
    assert.ok(running.characterMixerTime > 0);
    await activate("shoot");
    await activate("burst");
    await activate("step");
    await activate("shoot");
    await activate("pause");
    const paused = await page.evaluate(() => window.singleRigInspect());
    assert.equal(paused.burst.visible, true);
    await activate("step");
    const held = await page.evaluate(() => window.singleRigInspect());
    assert.equal(held.characterMixerTime, paused.characterMixerTime);
    assert.deepEqual(held.actions, paused.actions);
    assert.deepEqual(held.shot, paused.shot);
    if (held.carry) {
      assert.equal(held.carry.active, true);
      assert.deepEqual(held.carry, paused.carry);
    }
    assert.ok(held.burst.timeSeconds > paused.burst.timeSeconds);
    for (let i = 0; i < 7; i++) await activate("step");
    const expired = await page.evaluate(() => window.singleRigInspect());
    assert.equal(expired.burst.visible, false);
    assert.equal(expired.characterMixerTime, paused.characterMixerTime);
    await activate("retry");
    const retry = await page.evaluate(() => window.singleRigInspect());
    assert.equal(retry.baseClip, "Run");
    assert.equal(retry.shot.active, false);
    assert.equal(retry.shot.weight, 0);
    assert.equal(retry.characterMixerTime, expired.characterMixerTime);
    assert.equal(retry.burst.visible, false);
    assert.equal(retry.resources.totalMixerCount, 2);
    await activate("dispose");
    await activate("dispose");
    const disposed = await page.evaluate(() => window.singleRigInspect());
    assert.equal(disposed.resources.totalMixerCount, 0);
    report.ui.push({
      mode,
      status: "PASS",
      running,
      paused,
      held,
      expired,
      retry,
      disposed,
    });
    await context.close();
  }
  assert.deepEqual(report.errors, []);
  const movie = join(out, "single-rig-preview.mp4");
  const encoder = spawn(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-framerate",
      "30",
      "-i",
      join(out, "frames/%03d.png"),
      "-c:v",
      "libx264",
      "-crf",
      "19",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      movie,
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  let encoderError = "";
  encoder.stderr.on("data", (d) => {
    encoderError += d;
  });
  assert.equal((await once(encoder, "close"))[0], 0, encoderError);
  report.encoded = JSON.parse(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-count_frames",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=width,height,codec_name,nb_read_frames,r_frame_rate",
        "-of",
        "json",
        movie,
      ],
      { encoding: "utf8" },
    ),
  ).streams[0];
  assert.equal(Number(report.encoded.nb_read_frames), 79);
  assert.equal(report.encoded.r_frame_rate, "30/1");
  report.status = "PASS";
} catch (error) {
  report.status = "FAIL";
  report.failure = String(error);
  process.exitCode = 1;
} finally {
  await browser?.close();
  await server.close();
  await writeFile(
    join(out, "render-report.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(
    JSON.stringify({
      status: report.status,
      frames: report.frames.length,
      ui: report.ui.map((x) => x.mode),
      errors: report.errors,
      failure: report.failure,
    }),
  );
}
