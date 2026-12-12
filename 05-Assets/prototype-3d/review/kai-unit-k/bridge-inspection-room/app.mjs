import "./style.css";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { createSingleRigVelocityCarrySession as createSession } from "./frozen/helper.mjs";
import { measureSingleRigAimReference as measure } from "./frozen/observer.mjs";
import data from "./build-data.json";
const $ = (id) => document.getElementById(id),
  FPS = 30,
  END = 78;
const copy = (value) => structuredClone(value);
const loader = new GLTFLoader();
const [sourceModel, sourceFit] = await Promise.all([
  loader.loadAsync(new URL("./assets/model.glb", document.baseURI).href),
  loader.loadAsync(new URL("./assets/fit.glb", document.baseURI).href),
]).catch((e) => {
  $("status").textContent = "Không tải được nguồn: " + e.message;
  throw e;
});
function sourceFingerprint() {
  return JSON.stringify(
    [sourceModel, sourceFit].map((g) => ({
      nodes: nodeRows(g.scene),
      clips: g.animations.map((c) => ({
        name: c.name,
        duration: c.duration,
        tracks: c.tracks.map((t) => ({
          name: t.name,
          times: Array.from(t.times),
          values: Array.from(t.values),
        })),
      })),
      materials: materials(g.scene).map((m) => ({
        name: m.name,
        opacity: m.opacity,
        color: m.color?.toArray(),
        transparent: m.transparent,
      })),
    })),
  );
}
function nodeRows(root) {
  const nodes = {};
  root?.traverse((n) => {
    nodes[n.name] = {
      position: n.position.toArray(),
      quaternion: n.quaternion.toArray(),
      scale: n.scale.toArray(),
      matrixWorld: n.matrixWorld.toArray(),
      visible: n.visible,
    };
  });
  return nodes;
}
function materials(root) {
  const set = new Set();
  root.traverse((n) => {
    for (const m of n.material
      ? Array.isArray(n.material)
        ? n.material
        : [n.material]
      : [])
      set.add(m);
  });
  return [...set];
}
function isolatedTemplate(gltf) {
  const scene = clone(gltf.scene),
    clones = new Map();
  scene.traverse((n) => {
    if (n.material) {
      const get = (m) => {
        if (!clones.has(m)) clones.set(m, m.clone());
        return clones.get(m);
      };
      n.material = Array.isArray(n.material)
        ? n.material.map(get)
        : get(n.material);
    }
  });
  return { scene, animations: gltf.animations };
}
const sourceBefore = sourceFingerprint();
const scenarios = [
  {
    id: "manual-pause-fx",
    title: "Manual · pause / FX / reset / dispose",
    commands: data.fixture.manualFixture.commands.map((c) => ({
      time: c.time,
      op: c.type === "resume" ? "pause" : c.type,
      ...(c.type === "pause" || c.type === "resume"
        ? { value: c.type === "pause" }
        : {}),
    })),
  },
  ...data.profiles.scenarios.map((s) => ({
    id: s.id,
    title: s.id + " · Shoot (không FX tự động)",
    commands: s.shootTimesSeconds.map((time) => ({ time, op: "shoot" })),
  })),
];
for (const scenario of scenarios) {
  const option = document.createElement("option");
  option.value = scenario.id;
  option.textContent = scenario.title;
  $("scenario").append(option);
}
const panels = [data.control, data.candidate].map((config, index) => {
  const model = isolatedTemplate(sourceModel),
    fit = isolatedTemplate(sourceFit),
    scene = new T.Scene();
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
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  $("stage" + index).append(renderer.domElement);
  const camera = new T.PerspectiveCamera(40, 1, 0.05, 40);
  camera.position.set(3.8, 2.3, 5.8);
  camera.lookAt(-0.2, 0.25, 0.5);
  const guides = new T.Group(),
    sphere = new T.SphereGeometry(0.022, 12, 8),
    lines = [];
  for (const [color, dashed] of [
    [0x45efff, false],
    [0xffc254, true],
  ]) {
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
    lines.push({ line, markers });
  }
  scene.add(guides);
  return {
    index,
    config,
    model,
    fit,
    scene,
    renderer,
    camera,
    guides,
    lines,
    session: null,
    aim: null,
    viewport: null,
  };
});
const views = data.inspectionViews;
let viewId = views.defaultViewId,
  zoom = views.zoom.default;
for (const v of views.views) {
  const option = document.createElement("option");
  option.value = v.id;
  option.textContent = v.label;
  $("view").append(option);
}
function currentView() {
  return views.views.find((v) => v.id === viewId);
}
function viewState() {
  const v = currentView();
  return copy({
    presetId: viewId,
    label: v.label,
    zoom,
    zoomSemantics: views.zoom.semantics,
    framingAnchorId: v.framingAnchorId,
    anchorPolicy: views.anchorPolicy,
    fixedTargetM: v.target,
    authoredPositionM: v.position,
    detailCrop: v.detailCrop,
    measurementBasis: views.measurement.basis,
    modelSha256: views.measurement.modelSha256,
    controlConfigSha256: views.measurement.configSha256,
  });
}
function applyView() {
  const v = currentView();
  for (const p of panels) {
    const target = new T.Vector3().fromArray(v.target);
    p.camera.position.fromArray(v.position);
    if (zoom !== 1)
      p.camera.position.sub(target).divideScalar(zoom).add(target);
    p.camera.up.fromArray(v.up);
    p.camera.fov = v.fovDegrees;
    p.camera.near = v.nearM;
    p.camera.far = v.farM;
    p.camera.lookAt(target);
    p.camera.updateProjectionMatrix();
  }
  $("view").value = viewId;
  $("zoom").value = String(zoom);
  $("zoom-value").textContent = zoom.toFixed(2).replace(".", ",") + "×";
  $("view-status").textContent =
    v.label +
    " · Hai panel cùng camera, mốc cố định từ nguồn. " +
    (v.detailCrop
      ? "Cận cảnh có cắt thân; mũ/pháo có thể ra khỏi khung ở tư thế khác."
      : "Zoom lớn có thể cắt hình; không tự bám nhân vật.");
}
function chooseView(id) {
  if (!views.views.some((v) => v.id === id))
    throw Error("Unknown inspection view");
  viewId = id;
  applyView();
  draw();
  return viewState();
}
function setZoom(value) {
  if (
    !Number.isFinite(value) ||
    value < views.zoom.min ||
    value > views.zoom.max ||
    Math.abs(
      (value - views.zoom.min) / views.zoom.step -
        Math.round((value - views.zoom.min) / views.zoom.step),
    ) > 1e-8
  )
    throw Error("Zoom outside supported steps");
  zoom = Number(value.toFixed(2));
  applyView();
  draw();
  return viewState();
}
function resetView() {
  viewId = views.defaultViewId;
  zoom = views.zoom.default;
  applyView();
  draw();
  return viewState();
}
function framing() {
  return copy(
    panels.map((p) => {
      const r = p.session.getOwnedResources(),
        groups = { body: [], helmet: [], cannon: [] };
      r.characterRoot?.traverse((n) => {
        if (!n.isSkinnedMesh) return;
        const a = n.geometry.attributes,
          world = new T.Vector3();
        for (let i = 0; i < a.position.count; i++) {
          n.getVertexPosition(i, world);
          world.applyMatrix4(n.matrixWorld);
          const ndc = world.clone().project(p.camera).toArray();
          groups.body.push(ndc);
          for (const [region, bone] of [
            ["helmet", "Helmet"],
            ["cannon", "ForearmR"],
          ]) {
            let weight = 0;
            for (let k = 0; k < 4; k++)
              if (
                n.skeleton.bones[a.skinIndex.getComponent(i, k)].name === bone
              )
                weight += a.skinWeight.getComponent(i, k);
            if (weight > 0.5) groups[region].push(ndc);
          }
        }
      });
      return Object.fromEntries(
        Object.entries(groups).map(([name, points]) => [
          name,
          points.length
            ? {
                vertices: points.length,
                min: [0, 1, 2].map((i) => Math.min(...points.map((v) => v[i]))),
                max: [0, 1, 2].map((i) => Math.max(...points.map((v) => v[i]))),
                inside: points.filter((v) => v.every((x) => x >= -1 && x <= 1))
                  .length,
              }
            : null,
        ]),
      );
    }),
  );
}
let frame = -1,
  cursor = 0,
  nextOp = 0,
  fixturePaused = false,
  playing = false,
  playOrigin = 0,
  raf = null,
  retiredPairs = 0,
  lastRetired = [],
  scenario = scenarios[0];
const materialIsolation = (() => {
  const a = new Set([
    ...materials(panels[0].model.scene),
    ...materials(panels[0].fit.scene),
  ]);
  return (
    [
      ...materials(panels[1].model.scene),
      ...materials(panels[1].fit.scene),
    ].every((m) => !a.has(m)) &&
    panels.every((p) =>
      [...materials(p.model.scene), ...materials(p.fit.scene)].every(
        (m) =>
          !materials(sourceModel.scene).includes(m) &&
          !materials(sourceFit.scene).includes(m),
      ),
    )
  );
})();
function fresh() {
  lastRetired = [];
  for (const p of panels)
    if (p.session) {
      p.session.dispose();
      p.session.rootGroup.removeFromParent();
      lastRetired.push(p.session.inspect().resources);
    }
  if (lastRetired.length) retiredPairs++;
  for (const p of panels) {
    p.session = createSession(T, p.model, p.fit, p.config, {
      cloneSkeleton: clone,
    });
    p.scene.add(p.session.rootGroup);
  }
  frame = -1;
  cursor = 0;
  nextOp = 0;
  fixturePaused = false;
}
function tick(dt) {
  for (const p of panels)
    if (p.session.inspect().state !== "disposed")
      p.session.advance(dt, { paused: fixturePaused });
}
function draw() {
  for (const p of panels) {
    p.aim = measure(T, p.session, 2);
    p.guides.visible = $("guides").checked && Boolean(p.aim);
    if (p.aim) {
      for (const [g, a, b] of [
        [p.lines[0], p.aim.actualMuzzleM, p.aim.actualTipM],
        [p.lines[1], p.aim.nativeMuzzleM, p.aim.nativeTipM],
      ]) {
        const attr = g.line.geometry.attributes.position;
        attr.setXYZ(0, ...a);
        attr.setXYZ(1, ...b);
        attr.needsUpdate = true;
        g.line.geometry.computeBoundingSphere();
        g.line.computeLineDistances();
        g.markers[0].position.fromArray(a);
        g.markers[1].position.fromArray(b);
      }
    }
    const rect = $("stage" + p.index).getBoundingClientRect();
    p.viewport = {
      width: rect.width,
      height: rect.height,
      devicePixelRatio,
      renderPixelRatio: p.renderer.getPixelRatio(),
    };
    p.renderer.setSize(rect.width, rect.height, false);
    p.camera.aspect = rect.width / rect.height;
    p.camera.updateProjectionMatrix();
    p.renderer.render(p.scene, p.camera);
    const r = p.session.inspect();
    $("stats" + p.index).textContent =
      r.state === "disposed"
        ? "Đã dispose · rig 0 · mixer 0"
        : `Nhân vật ${fixturePaused ? "đang pause" : "đang chạy"} · FX ${r.burst.visible ? "hiện" : "ẩn"} · rig 1 · mixer 2\nClock nhân vật ${r.characterMixerTime.toFixed(3)} / FX ${r.effectMixerTime.toFixed(3)} s${$("guides").checked && p.aim ? " · góc " + ((p.aim.angleRadians * 180) / Math.PI).toFixed(2) + "°" : ""}`;
  }
  $("frame").value = String(frame);
  $("time").textContent =
    `${frame} / ${END} · ${(frame / FPS).toFixed(3).replace(".", ",")} s`;
  $("previous").disabled = frame <= 0;
  $("next").disabled = frame >= END;
  $("status").textContent =
    `DRAFT · ${scenario.id} · timeline 30 fps · ${panels.reduce((n, p) => n + p.session.inspect().resources.totalMixerCount, 0)} mixer đang giữ · G1 còn mở`;
}
function setFrame(target) {
  if (!Number.isInteger(target) || target < 0 || target > END)
    throw Error("Frame outside [0,78]");
  if (target < frame) fresh();
  for (let f = frame + 1; f <= target; f++) {
    const time = f / FPS;
    while (
      nextOp < scenario.commands.length &&
      scenario.commands[nextOp].time <= time
    ) {
      const command = scenario.commands[nextOp++];
      tick(command.time - cursor);
      cursor = command.time;
      for (const p of panels) {
        if (command.op === "shoot") p.session.triggerShoot();
        if (command.op === "burst") p.session.triggerBurst();
        if (command.op === "reset") p.session.reset();
        if (command.op === "dispose") p.session.dispose();
      }
      if (command.op === "pause") fixturePaused = command.value;
    }
    tick(time - cursor);
    cursor = time;
  }
  frame = target;
  draw();
  return snapshot();
}
function stop() {
  playing = false;
  if (raf !== null) cancelAnimationFrame(raf);
  raf = null;
  $("play").textContent = "Phát";
}
function play() {
  if (playing) {
    stop();
    return;
  }
  if (frame === END) {
    fresh();
    setFrame(0);
  }
  playing = true;
  $("play").textContent = "Dừng xem";
  playOrigin = performance.now() - (frame * 1000) / FPS;
  const loop = (now) => {
    if (!playing) return;
    const next = Math.min(END, Math.floor(((now - playOrigin) * FPS) / 1000));
    if (next > frame) setFrame(next);
    if (frame === END) stop();
    else raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
}
function rawSession(p) {
  const r = p.session.getOwnedResources(),
    root = r.characterRoot,
    names = [];
  root?.traverse((n) => {
    if (n.isBone) names.push(n.name);
  });
  return root
    ? {
        characterMatrix: root.matrixWorld.toArray(),
        nodes: Object.fromEntries(
          [...new Set([...names, "Muzzle"])].map((name) => {
            const n = root.getObjectByName(name);
            return [
              name,
              {
                position: n.position.toArray(),
                quaternion: n.quaternion.toArray(),
                scale: n.scale.toArray(),
                worldMatrix: n.matrixWorld.toArray(),
              },
            ];
          }),
        ),
        effect: nodeRows(r.effectMount),
      }
    : null;
}
function snapshot() {
  return copy({
    schema: "ST76_INSPECTION_SNAPSHOT_V1",
    scenario: scenario.id,
    frame,
    timeSeconds: frame / FPS,
    transportPlaying: playing,
    fixturePaused,
    guidesEnabled: $("guides").checked,
    view: viewState(),
    panels: panels.map((p) => ({
      variant: p.index ? "CANDIDATE74_T080" : "CONTROL70_T120",
      receipt: p.session.inspect(),
      aim: p.aim,
      raw: rawSession(p),
      guidesVisible: p.guides.visible,
      guideBuffers: p.lines.map((g) =>
        Array.from(g.line.geometry.attributes.position.array),
      ),
      viewport: p.viewport,
      guideNdc: p.aim
        ? [
            p.aim.actualMuzzleM,
            p.aim.actualTipM,
            p.aim.nativeMuzzleM,
            p.aim.nativeTipM,
          ].map((a) => new T.Vector3().fromArray(a).project(p.camera).toArray())
        : null,
      camera: {
        fov: p.camera.fov,
        target: currentView().target,
        up: p.camera.up.toArray(),
        near: p.camera.near,
        far: p.camera.far,
        position: p.camera.position.toArray(),
        quaternion: p.camera.quaternion.toArray(),
      },
    })),
    resources: {
      liveMixers: panels.reduce(
        (n, p) => n + p.session.inspect().resources.totalMixerCount,
        0,
      ),
      liveCharacterRigs: panels.reduce(
        (n, p) => n + p.session.inspect().resources.characterRigCount,
        0,
      ),
      retiredPairs,
      lastRetired,
      materialIsolation,
      sourceUnchanged: sourceBefore === sourceFingerprint(),
      retainedPanelTemplates: 4,
      guidePrimitives: 12,
      renderers: 2,
    },
  });
}
function choose(id) {
  const found = scenarios.find((s) => s.id === id);
  if (!found) throw Error("Unknown scenario");
  stop();
  scenario = found;
  $("scenario").value = id;
  fresh();
  return setFrame(0);
}
$("play").onclick = play;
$("previous").onclick = () => {
  stop();
  setFrame(frame - 1);
};
$("next").onclick = () => {
  stop();
  setFrame(frame + 1);
};
$("restart").onclick = () => {
  stop();
  fresh();
  setFrame(0);
};
$("frame").oninput = () => {
  stop();
  setFrame(Number($("frame").value));
};
$("scenario").onchange = () => choose($("scenario").value);
$("guides").onchange = draw;
$("view").onchange = () => chooseView($("view").value);
$("zoom").oninput = () => setZoom(Number($("zoom").value));
$("reset-view").onclick = resetView;
$("export").onclick = () => {
  const observation = {
    schema: "ST76_DRAFT_OBSERVATION_V1",
    status: "DRAFT_OBSERVATION_NOT_APPROVAL",
    note: $("note").value,
    provenance: data.manifest,
    snapshot: snapshot(),
    limits: data.manifest.limits,
  };
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(observation, null, 2) + "\n"], {
      type: "application/json",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `unit-k-${scenario.id}-frame-${frame}-DRAFT.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
};
window.addEventListener("resize", draw);
$("provenance").textContent = JSON.stringify(data.manifest, null, 2);
fresh();
applyView();
$("view").disabled = false;
$("zoom").disabled = false;
for (const button of document.querySelectorAll("button"))
  button.disabled = false;
$("frame").disabled = false;
setFrame(0);
if (new URLSearchParams(location.search).get("debug") === "1")
  window.reviewRoom = {
    inspect: () => snapshot(),
    view: () => viewState(),
    chooseView,
    setZoom,
    resetView,
    framing,
    seek: (n) => {
      stop();
      return setFrame(n);
    },
    choose,
    probeIsolation: () => {
      stop();
      const at = frame;
      if (panels[0].session.inspect().state === "disposed") {
        fresh();
        setFrame(0);
      }
      const before = JSON.stringify({
        receipt: panels[1].session.inspect(),
        raw: rawSession(panels[1]),
      });
      panels[0].session.triggerBurst();
      panels[0].session.advance(0.07, { paused: false });
      const unchanged =
        before ===
        JSON.stringify({
          receipt: panels[1].session.inspect(),
          raw: rawSession(panels[1]),
        });
      fresh();
      setFrame(at);
      return {
        otherPanelUnchanged: unchanged,
        sourceUnchanged: sourceBefore === sourceFingerprint(),
        materialIsolation,
        restoredFrame: frame,
      };
    },
    provenance: () => copy(data.manifest),
  };
window.reviewRoomReady = true;
