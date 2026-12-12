// ST74 duration experiment, adapted from frozen ST72 guide renderer.
// DRAFT: REPO CANDIDATE_CONFIG FRESH_EXTERNAL_OUTPUT [--control]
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

const [repoArg, candidateArg, outArg, mode] = process.argv.slice(2);
assert(!mode || mode === "--control");
assert(
  repoArg && candidateArg && outArg,
  "Expected REPO CANDIDATE_CONFIG FRESH_EXTERNAL_OUTPUT",
);
const repo = await realpath(resolve(repoArg));
const candidateConfigPath = await realpath(resolve(candidateArg));
const study = join(
  repo,
  "05-Assets/prototype-3d/review/kai-unit-k/single-rig-aim-cue-study",
);
const out = resolve(outArg);
assert(
  out !== "/" &&
    out !== repo &&
    !out.startsWith(repo + "/") &&
    !repo.startsWith(out + "/"),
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
const studyRecipePath = join(study, "single-rig-aim-cue-scenarios.json");
assert.equal(
  hash(await readFile(studyRecipePath)),
  "393951cf9992d140e9e4741f5858947d7ded149ee97212da94c8b4929f6c6a61",
);
const studyCfg = JSON.parse(await readFile(studyRecipePath, "utf8"));
const recipePath = join(repo, studyCfg.recipe70Relative);
const baselineConfig = JSON.parse(await readFile(recipePath, "utf8"));
const candidateBytes = await readFile(candidateConfigPath);
assert.equal(
  hash(candidateBytes),
  "088fcdd154d79cfd00b82a1258345bffc93b5ed1743548cfebc7c8baa593272e",
);
const candidateConfig = JSON.parse(candidateBytes);
assert.deepEqual(
  candidateConfig,
  { ...baselineConfig, bridgeDurationSeconds: 0.08 },
  "Only bridgeDurationSeconds may change",
);
const cfg = structuredClone(
  mode === "--control" ? baselineConfig : candidateConfig,
);
cfg.guideLengthM = studyCfg.guideLengthM;
cfg.sourcePreview = JSON.parse(
  await readFile(join(repo, studyCfg.previewEventsRelative), "utf8"),
);
const game = join(repo, "game");
const req = createRequire(join(game, "package.json"));
const { createServer } = await import(pathToFileURL(req.resolve("vite")));
const { chromium, devices } = req("playwright");
const paths = {
  helper: join(repo, studyCfg.helper70Relative),
  observer: join(study, "single-rig-aim-reference.mjs"),
  sourcePreview: join(repo, studyCfg.previewEventsRelative),
  baselineHelper: join(
    repo,
    "05-Assets/prototype-3d/review/kai-unit-k/single-rig-pose-carry-study/single-rig-pose-carry-session.mjs",
  ),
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
inputHashes.studyRecipe = hash(await readFile(studyRecipePath));
inputHashes.candidateConfig = hash(candidateBytes);
inputHashes.activeConfig =
  mode === "--control" ? inputHashes.recipe : inputHashes.candidateConfig;
assert.equal(inputHashes.recipe, studyCfg.recipe70Sha256);
assert.equal(inputHashes.helper, studyCfg.helper70Sha256);
assert.equal(
  inputHashes.observer,
  studyCfg.observerSha256 ??
    "e98b27dadef735ba882b377ed761a529e665c3d33e49b1bf4ed4d0cba3665fbc",
);
assert.equal(inputHashes.sourcePreview, studyCfg.previewEventsSha256);
inputHashes.renderer = hash(await readFile(new URL(import.meta.url)));
assert.equal(inputHashes.model, cfg.sourceSha256);
assert.equal(inputHashes.fit, cfg.vfxSha256);
assert.equal(inputHashes.weightHelper, cfg.weightHelperSha256);
assert.equal(
  inputHashes.baselineHelper,
  "c7eaf1ba1650e020018a47f371f9be75665141cf19a1b4e4377a1bbf51694bae",
);
cfg.variant = mode === "--control" ? "CONTROL70_T120" : "SHORT74_T080";
const schedule = studyCfg.manualFixture.commands.map((c) => ({
  time: c.time,
  op: c.type === "resume" ? "pause" : c.type,
  ...(c.type === "pause" || c.type === "resume"
    ? { value: c.type === "pause" }
    : {}),
}));
assert.equal(studyCfg.manualFixture.endWallSeconds, 2.6);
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
  const [{ GLTFLoader }, { clone }, module, { measureSingleRigAimReference }] =
    await Promise.all([
      import(p.loader),
      import(p.skeleton),
      import(p.helper),
      import(p.observer),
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
  const camera = new T.PerspectiveCamera(40, 1, 0.05, 40);
  camera.position.set(3.8, 2.3, 5.8);
  camera.lookAt(-0.2, 0.25, 0.5);
  const guides = new T.Group();
  guides.name = "ST74DiagnosticGuides_NOT_CHARACTER";
  const sphere = new T.SphereGeometry(0.022, 12, 8);
  function makeGuide(color, dashed) {
    const geometry = new T.BufferGeometry().setFromPoints([
      new T.Vector3(),
      new T.Vector3(),
    ]);
    const material = dashed
      ? new T.LineDashedMaterial({
          color,
          dashSize: 0.09,
          gapSize: 0.05,
          depthTest: false,
        })
      : new T.LineBasicMaterial({ color, depthTest: false });
    const line = new T.Line(geometry, material);
    line.renderOrder = 10;
    const markers = [0, 1].map(
      () =>
        new T.Mesh(
          sphere,
          new T.MeshBasicMaterial({ color, depthTest: false }),
        ),
    );
    for (const m of markers) m.renderOrder = 11;
    guides.add(line, ...markers);
    return { line, markers };
  }
  const actualGuide = makeGuide(0x45efff, false),
    nativeGuide = makeGuide(0xffc254, true);
  scene.add(guides);
  let latestAim = null,
    latestGuideNdc = null;
  function refreshGuides() {
    latestAim = measureSingleRigAimReference(T, session, config.guideLengthM);
    guides.visible = Boolean(latestAim);
    latestGuideNdc = null;
    if (!latestAim) return;
    for (const [guide, start, end] of [
      [actualGuide, latestAim.actualMuzzleM, latestAim.actualTipM],
      [nativeGuide, latestAim.nativeMuzzleM, latestAim.nativeTipM],
    ]) {
      const attribute = guide.line.geometry.attributes.position;
      attribute.setXYZ(0, ...start);
      attribute.setXYZ(1, ...end);
      attribute.needsUpdate = true;
      guide.line.geometry.computeBoundingSphere();
      guide.line.computeLineDistances();
      guide.markers[0].position.fromArray(start);
      guide.markers[1].position.fromArray(end);
    }
  }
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
    refreshGuides();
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
    if (latestAim)
      latestGuideNdc = [
        latestAim.actualMuzzleM,
        latestAim.actualTipM,
        latestAim.nativeMuzzleM,
        latestAim.nativeTipM,
      ].map((p) => new T.Vector3().fromArray(p).project(camera).toArray());
    const receipt = session.inspect();
    const age = receipt.shot.ageSeconds,
      active = receipt.shot.active,
      cue = config.sourcePreview;
    document.querySelector("#stats").textContent = [
      "DRAFT / REVIEW ONLY",
      config.variant,
      "ST74 independent review pending",
      "Bridge T: " + config.bridgeDurationSeconds.toFixed(3) + "s",
      "CYAN solid = actual +Y",
      "AMBER dashed = native +Y",
      "2m guide; NOT range/hit",
      "Angle: " +
        (latestAim
          ? ((latestAim.angleRadians * 180) / Math.PI).toFixed(3) + " deg"
          : "--"),
      "Socket gap: " + (latestAim?.socketSeparationM.toFixed(4) ?? "--") + " m",
      "Tip gap: " + (latestAim?.tipSeparationM.toFixed(4) ?? "--") + " m",
      "Shot age: " +
        age.toFixed(4) +
        " / weight " +
        receipt.shot.weight.toFixed(3),
      "Carry age: " + (receipt.carry?.ageSeconds.toFixed(4) ?? "--"),
      "Source aim AGE: " +
        (active && age >= cue.aimWindow[0] && age < cue.aimWindow[1]),
      "Source flash AGE: " +
        (active && age >= cue.flashWindow[0] && age < cue.flashWindow[1]),
      "Actual manual FX: " + receipt.burst.visible,
      "Paused: " + paused + " / FX age " + receipt.burst.timeSeconds.toFixed(3),
      "Rig/FX clock: " +
        (receipt.characterMixerTime?.toFixed(3) ?? "--") +
        " / " +
        (receipt.effectMixerTime?.toFixed(3) ?? "--"),
      "Character rigs: " +
        receipt.resources.characterRigCount +
        " / mixers: " +
        receipt.resources.totalMixerCount,
      "Guide rigs/mixers: 0 / 0",
      "No target/art/runtime/G1 approval",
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
          const beforeAim = measureSingleRigAimReference(
            T,
            session,
            config.guideLengthM,
          );
          session.triggerShoot();
          const after = session.inspect();
          cuts.push({
            wallTime: command.time,
            before,
            after,
            beforeAim,
            afterAim: measureSingleRigAimReference(
              T,
              session,
              config.guideLengthM,
            ),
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
    return {
      frame: index,
      wallTime: index / 30,
      paused,
      cuts,
      receipt,
      raw,
      viewport: {
        width: innerWidth,
        height: innerHeight,
        pixelRatio: devicePixelRatio,
      },
      guideGeometry: latestAim
        ? {
            groupWorldMatrix: guides.matrixWorld.toArray(),
            actual: {
              positions: Array.from(
                actualGuide.line.geometry.attributes.position.array,
              ),
              worldMatrix: actualGuide.line.matrixWorld.toArray(),
              markerWorld: actualGuide.markers.map((m) =>
                m.matrixWorld.toArray(),
              ),
              color: actualGuide.line.material.color.getHexString(),
              depthTest: actualGuide.line.material.depthTest,
            },
            native: {
              positions: Array.from(
                nativeGuide.line.geometry.attributes.position.array,
              ),
              worldMatrix: nativeGuide.line.matrixWorld.toArray(),
              markerWorld: nativeGuide.markers.map((m) =>
                m.matrixWorld.toArray(),
              ),
              color: nativeGuide.line.material.color.getHexString(),
              depthTest: nativeGuide.line.material.depthTest,
              dashSize: nativeGuide.line.material.dashSize,
              gapSize: nativeGuide.line.material.gapSize,
            },
          }
        : null,
      uiLayout: (() => {
        const rect = (x) => {
          const r = x.getBoundingClientRect();
          return {
            left: r.left,
            top: r.top,
            right: r.right,
            bottom: r.bottom,
            width: r.width,
            height: r.height,
          };
        };
        const range = document.createRange();
        range.selectNodeContents(document.querySelector("#stats"));
        return {
          statsText: rect(range),
          header: rect(document.querySelector("header")),
          footer: rect(document.querySelector("footer")),
          buttons: Array.from(document.querySelectorAll("button"), rect),
        };
      })(),
      aimReference: latestAim,
      guideNdc: latestGuideNdc,
      guides: {
        visible: guides.visible,
        primitives: guides.children.length,
        helperRigCount: receipt.resources.characterRigCount,
        referenceRigCount: 0,
        referenceMixerCount: 0,
        depthTest: false,
      },
      sourceAnnotations: {
        aimAge:
          receipt.shot.active &&
          receipt.shot.ageSeconds >= config.sourcePreview.aimWindow[0] &&
          receipt.shot.ageSeconds < config.sourcePreview.aimWindow[1],
        flashAge:
          receipt.shot.active &&
          receipt.shot.ageSeconds >= config.sourcePreview.flashWindow[0] &&
          receipt.shot.ageSeconds < config.sourcePreview.flashWindow[1],
        dispatched: false,
      },
    };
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
  window.singleRigAim = () => ({
    aim: latestAim,
    guideNdc: latestGuideNdc,
    visible: guides.visible,
  });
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
const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Unit-K .08 vs .12 bridge draft</title><style>body{margin:0;overflow:hidden;background:#0d2029;color:#e3f5f3;font:13px system-ui}canvas{display:block}header{position:absolute;top:0;left:0;right:0;padding:12px 16px;height:34px;background:#081820}#stats{position:absolute;top:66px;right:10px;width:204px;line-height:1.3;white-space:pre;font-size:11px}footer{position:absolute;left:12px;bottom:4px;display:flex;gap:6px}button{min-width:70px;height:48px;color:#e3f5f3;background:#163d44;border:1px solid #5b8b8c;border-radius:7px;font:14px system-ui}button:disabled{opacity:.45}@media(max-height:450px){#stats{font-size:9.5px;line-height:1.15;top:60px}header{font-size:12px}}</style></head><body><header>${cfg.variant} · UNIT-K ONE RIG / ONE FX MIXER · REVIEW ONLY<br>T=${cfg.bridgeDurationSeconds.toFixed(3)}s · CYAN actual / AMBER native · 2m diagnostic only, NOT range/target/hit</header><aside id="stats"></aside><footer><button id="shoot">Shoot</button><button id="burst">Burst</button><button id="pause">Pause rig</button><button id="step">Step 1/30</button><button id="retry">Retry</button><button id="dispose">Dispose</button></footer><script type="module">import * as THREE from 'three';(${client.toString()})(THREE,${JSON.stringify(browserPaths)},${JSON.stringify(cfg)},${JSON.stringify(schedule)}).catch(error=>{window.singleRigError=String(error);console.error(error)});</script></body></html>`;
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
    "ST74 single predeclared .08 duration vs frozen70 .12 using SAME helper92 and GLBs. Frozen71 observer, no extra rig/mixer; diagnostic2m overlaydepthtestfalse, not range/target/miss/hit. Finite timing experiment, no profile/policy/runtime or G1 acceptance.",
  variant: cfg.variant,
  independentReview: "PENDING_AT_CAPTURE",
  bridgeDurationSeconds: cfg.bridgeDurationSeconds,
  parameterDelta: { bridgeDurationSeconds: { control: 0.12, candidate: 0.08 } },
  sameHelperForBothVariants: true,
  guideLengthM: cfg.guideLengthM,
  sourcePreview: cfg.sourcePreview,
  guideSemantics:
    "Overlay geometry, depthTest false; 2m is not range/target/miss/hit",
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
    const purity = await page.evaluate(() => {
      const before = JSON.stringify(window.singleRigInspect());
      for (let i = 0; i < 20; i++) window.singleRigAim();
      return before === JSON.stringify(window.singleRigInspect());
    });
    assert.equal(purity, true);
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
    const disposedAim = await page.evaluate(() => window.singleRigAim());
    assert.equal(disposedAim.aim, null);
    assert.equal(disposedAim.visible, false);
    report.ui.push({
      disposedAim,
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
