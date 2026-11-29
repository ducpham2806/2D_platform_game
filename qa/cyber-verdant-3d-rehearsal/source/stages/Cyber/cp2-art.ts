/// <reference types="vite/client" />
import type { Group, Object3D } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import unrecordedUrl from "./art/CV_VB_CP2_unrecorded.glb?url";
import recordedUrl from "./art/CV_VB_CP2_recorded.glb?url";
import { cp2 } from "./layout";

export const CP2_ART_Y_OFFSET = .035;

/** Presentation only. Do not add these meshes to room collision or checkpoint registration. */
export function cp2ArtPreview(
  scene: Object3D,
  fallback: Object3D,
  href: string,
  hideOriginalPad: () => void,
  loader = new GLTFLoader(),
) {
  let models: {unrecorded: Group; recorded: Group} | undefined;
  let recorded = false;
  const draw = () => {
    fallback.visible = !models;
    if (models) {
      models.unrecorded.visible = !recorded;
      models.recorded.visible = recorded;
    }
  };
  const enabled = new URL(href).searchParams.get("cp2art") === "1";
  if (enabled) {
    void Promise.all([
      loader.loadAsync(new URL(unrecordedUrl, href).href),
      loader.loadAsync(new URL(recordedUrl, href).href),
    ]).then(([first, second]) => {
      const unrecorded = first.scene;
      const recordedModel = second.scene;
      unrecorded.name = "v-b-cp2-inlay-unrecorded";
      recordedModel.name = "v-b-cp2-inlay-recorded";
      for (const model of [unrecorded, recordedModel]) {
        model.position.set(cp2.x, cp2.y + CP2_ART_Y_OFFSET, cp2.z);
        model.visible = false;
        scene.add(model);
      }
      hideOriginalPad();
      models = { unrecorded, recorded: recordedModel };
      draw();
    }).catch(() => {
      // Optional art must never make the stage unavailable.
      draw();
    });
  }
  return { setRecorded(value: boolean) { recorded = value; draw(); } };
}
