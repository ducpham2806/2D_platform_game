import { KaiActor } from "../../../game/src/prototype3d/models";
import { PrototypeRoom } from "../../../game/src/logic/prototype3d/room";
import { parsePrototype3d } from "../../../game/src/core/prototype3d-config";
import * as T from "../../../game/node_modules/three/build/three.module.js";
import { GLTFLoader } from "../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js";
import { sheet } from "./sheet.mjs";

window.capture = async ({ data, config }) => {
  const settings = parsePrototype3d(config);
  const dt = settings.stepSec;
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setSize(200, 260);
  renderer.setClearColor(0x101c2b);
  const camera = new T.OrthographicCamera(-1, 1, 2.2, -0.4, 0.1, 20);
  camera.position.set(5, 0, 2);
  camera.lookAt(0, 0, 0);
  const rows = [];
  for (const dash of [false, true]) {
    const model = await new GLTFLoader().parseAsync(
      Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer,
      "",
    );
    const actor = new KaiActor(model);
    const room = new PrototypeRoom(settings);
    const foot = model.scene.getObjectByName("Boot001");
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
    for (let i = 0; i < 30; i++) step();
    step({ z: 0.1 });
    step();
    const frames = [];
    let previous, velocity;
    for (let i = -4; i <= 8; i++) {
      step({ jump: i === -4, dash: dash && i === 1 });
      if (i < -1) continue;
      // Cancel world translation and yaw on the parent without touching the mixer.
      actor.root.updateMatrix();
      scene.matrixAutoUpdate = false;
      scene.matrix.copy(actor.root.matrix).invert();
      scene.matrixWorldNeedsUpdate = true;
      renderer.render(scene, camera);
      const image = document.createElement("canvas");
      image.width = 200;
      image.height = 260;
      image.getContext("2d").drawImage(renderer.domElement, 0, 0);
      const p = new T.Vector3(),
        v = new T.Vector3();
      const count = foot.geometry.attributes.position.count;
      for (let j = 0; j < count; j++) p.add(foot.getVertexPosition(j, v));
      foot.localToWorld(p.divideScalar(count));
      const screen = p.clone().project(camera);
      const ctx = image.getContext("2d");
      ctx.beginPath();
      ctx.arc((1 + screen.x) * 100, (1 - screen.y) * 130, 4, 0, 2 * Math.PI);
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
        mm: motion ? motion.length() * 1000 : null,
        dv: velocity ? (motion.distanceTo(velocity) * 1000) / dt : null,
      });
      previous = p;
      velocity = motion;
    }
    rows.push(frames);
  }
  const png = sheet(rows).toDataURL().split(",")[1];
  return {
    png,
    rows: rows.map((row) => row.map(({ image, ...data }) => data)),
  };
};
