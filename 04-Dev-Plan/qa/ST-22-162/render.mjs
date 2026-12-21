import { KaiActor } from "../../../game/src/prototype3d/models";
import { PrototypeView } from "../../../game/src/prototype3d/view";
import { PrototypeRoom } from "../../../game/src/logic/prototype3d/room";
import { parsePrototype3d } from "../../../game/src/core/prototype3d-config";
import * as T from "../../../game/node_modules/three/build/three.module.js";
import { GLTFLoader } from "../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js";
import { sheet } from "./sheet.mjs";
window.capture = async ({ source, data, config }) => {
  const settings = parsePrototype3d(config);
  const view = new PrototypeView(
    document.createElement("canvas"),
    settings,
    undefined,
    false,
  );
  const { scene, renderer } = view;
  const width = 420,
    height = 260;
  renderer.setSize(width, height);
  scene.background = new T.Color(0x152d3d);
  scene.fog = null;
  const lights = scene.children.filter((o) => o.isLight);
  const camera = new T.OrthographicCamera(-2.1, 2.1, 2.2, -0.4, 0.1, 20);
  const rows = [];
  function sample() {
    renderer.render(scene, camera);
    const image = document.createElement("canvas");
    image.width = width;
    image.height = height;
    const ctx = image.getContext("2d");
    ctx.drawImage(renderer.domElement, 0, 0);
    return { image, rgba: ctx.getImageData(0, 0, width, height).data };
  }
  for (const fire of [13, 14, 19]) {
    const model = await new GLTFLoader().parseAsync(
      Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer,
      "",
    );
    const actor = new KaiActor(model),
      room = new PrototypeRoom(settings);
    scene.clear();
    scene.add(...lights, actor.root);
    view.actor = actor;
    view.reset();
    const frames = [];
    for (let i = -36; i < fire + 6; i++) {
      room.step({
        x: 0,
        z: i === -6 ? 0.1 : 0,
        jump: i === -4,
        dash: i === 1,
        shoot: i === fire,
      });
      actor.update(room, settings.stepSec, false);
      view.updateBolts(room);
      if (i < fire) continue;
      const target = actor.root.position.clone();
      target.z += 1.05;
      camera.position.copy(target).add(new T.Vector3(5, 0, 1));
      camera.lookAt(target);
      const { visible, opacity } = actor.snapshot.shotFlash;
      const bolt = view.boltVisuals.get(room.bolts[0].id).mesh;
      function compareFlash() {
        const { image, rgba } = sample();
        actor.flash.visible = false;
        const off = sample().rgba;
        actor.flash.visible = visible;
        let pixels = 0;
        for (let j = 0; j < rgba.length; j += 4) {
          if (
            Math.abs(rgba[j] - off[j]) >= 4 ||
            Math.abs(rgba[j + 1] - off[j + 1]) >= 4 ||
            Math.abs(rgba[j + 2] - off[j + 2]) >= 4
          )
            pixels++;
        }
        return { image, pixels };
      }
      const { image, pixels } = compareFlash();
      bolt.visible = false;
      const noBoltPixels = compareFlash().pixels;
      bolt.visible = true;
      frames.push({
        image,
        age: i - fire,
        noBoltPixels,
        pixels,
        opacity,
        visible,
        muzzle: actor.barrel.toArray(),
        center: view.boltVisuals.get(room.bolts[0].id).mesh.position.toArray(),
      });
    }
    rows.push({ fire, frames });
  }
  const png = sheet(source, rows).toDataURL().split(",")[1];
  renderer.dispose();
  return {
    png,
    rows: rows.map(({ fire, frames }) => ({
      source,
      fire,
      frames: frames.map(({ image, ...f }) => f),
    })),
  };
};
