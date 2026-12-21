import { KaiActor } from "../../../game/src/prototype3d/models";
import { PrototypeRoom } from "../../../game/src/logic/prototype3d/room";
import { parsePrototype3d } from "../../../game/src/core/prototype3d-config";
import * as T from "../../../game/node_modules/three/build/three.module.js";
import { GLTFLoader } from "../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js";
import { panel } from "./panel.mjs";

window.capture = async ({ data, config }) => {
  const settings = parsePrototype3d(config);
  const dt = settings.stepSec;
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setSize(400, 520);
  renderer.setClearColor(0x101c2b);
  const camera = new T.OrthographicCamera(-1, 1, 2.2, -0.4, 0.1, 20);
  camera.position.set(5, 0, 2);
  camera.lookAt(0, 0, 0);
  const rows = [];
  for (const smooth of [false, true]) {
    const model = await new GLTFLoader().parseAsync(
      Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer,
      "",
    );
    const actor = new KaiActor(model);
    const room = new PrototypeRoom(settings);
    const foot = model.scene.getObjectByName("FootR");
    const scene = new T.Scene();
    const key = new T.DirectionalLight(0xfff4df, 2.6);
    key.position.set(4, 5, 3);
    const rim = new T.DirectionalLight(0x77deff, 3);
    rim.position.set(-2, 3, -4);
    scene.add(
      actor.root,
      key,
      rim,
      new T.HemisphereLight(0xffffff, 0xadcaff, 1.5),
    );
    actor.restartPose();
    if (smooth) installTrial(actor, 85);
    function step(input = {}) {
      room.step({
        x: 0,
        z: 0,
        jump: false,
        shoot: false,
        dash: false,
        ...input,
      });
      actor.update(room, dt, false);
    }
    const frames = [];
    let previous, velocity;
    for (let i = -36; i <= 23; i++) {
      step({ z: i === -6 ? 0.1 : 0, jump: i === -4, dash: i === 1 });

      // Cancel world translation and yaw on the parent without touching the mixer.
      actor.root.updateMatrix();
      scene.matrixAutoUpdate = false;
      scene.matrix.copy(actor.root.matrix).invert();
      scene.matrixWorldNeedsUpdate = true;
      renderer.render(scene, camera);
      const image = document.createElement("canvas");
      image.width = 400;
      image.height = 520;
      image.getContext("2d").drawImage(renderer.domElement, 0, 0);
      const p = foot.getWorldPosition(new T.Vector3());
      const landmarks = Object.fromEntries(
        ["FootL", "Helmet", "Muzzle", "Pelvis"].map((name) => [
          name,
          model.scene
            .getObjectByName(name)
            .getWorldPosition(new T.Vector3())
            .toArray(),
        ]),
      );
      const screen = p.clone().project(camera);
      const ctx = image.getContext("2d");
      ctx.beginPath();
      ctx.arc((1 + screen.x) * 200, (1 - screen.y) * 260, 6, 0, 2 * Math.PI);
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#ffcb45";
      ctx.fill();
      const motion = previous && p.clone().sub(previous);
      frames.push({
        image,
        step: i,
        clip: room.clip,
        pos: p.toArray(),
        landmarks,
        jumpWeight: actor.actions.get("Jump").isScheduled()
          ? actor.actions.get("Jump").getEffectiveWeight()
          : 0,
        dashWeight: actor.actions.get("Dash").isScheduled()
          ? actor.actions.get("Dash").getEffectiveWeight()
          : 0,
        mm: motion ? motion.length() * 1000 : null,
        dv: velocity ? (motion.distanceTo(velocity) * 1000) / dt : null,
      });
      previous = p;
      velocity = motion;
    }
    rows.push(frames);
  }
  window.frame = (index, slow) =>
    panel(
      rows.map((row) => row[index]),
      slow,
    )
      .toDataURL()
      .split(",")[1];
  return rows.map((row) => row.map(({ image, ...sample }) => sample));
};

// Only intercept this clone after the production actor schedules Dash -> Jump.
// Keep the real action clocks, skeleton and mixer evaluation order.
function installTrial(actor, durationMs) {
  const mixer = actor.mixer;
  const update = mixer.update.bind(mixer);
  const jump = actor.actions.get("Jump"),
    dash = actor.actions.get("Dash");
  let last,
    elapsed = 0;
  mixer.update = (delta) => {
    const clip = actor.snapshot.currentClip;
    if (last === "Dash" && clip === "Jump") elapsed = delta;
    else if (elapsed > 0) elapsed += delta;
    last = clip;
    if (!elapsed) return update(delta);
    if (clip !== "Jump") throw Error("Interrupted recovery");
    const t = Math.min(1, (elapsed * 1000) / durationMs);
    const w = t * t * (3 - 2 * t);
    jump.setEffectiveWeight(w);
    dash.setEffectiveWeight(1 - w);
    const result = update(delta);
    if (w === 1) {
      dash.stop().setEffectiveWeight(1);
      mixer.update = update;
    }
    return result;
  };
}
