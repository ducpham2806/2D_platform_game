import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import type { KaiClip, PrototypeRoom } from '../logic/prototype3d/room';
import { VERDANT_MODULES } from '../core/thorna-arena-config';

export type KitPart = 'Floor' | 'Platform' | 'Edge' | 'Wall';

const KIT_PARTS: readonly KitPart[] = ['Floor', 'Platform', 'Edge', 'Wall'];
const CLIPS: readonly KaiClip[] = ['Idle', 'Run', 'Jump', 'Fall', 'Land', 'Dash', 'Shoot'];

export interface Models3d {
  kai: GLTF;
  kit: ReadonlyMap<KitPart, THREE.Object3D>;
  terrain: 'standard' | 'verdant';
}

async function loadKit<T extends string>(
  loader: GLTFLoader,
  url: URL,
  names: readonly T[],
): Promise<ReadonlyMap<T, THREE.Object3D>> {
  const { scene } = await loader.loadAsync(url.href);
  const kit = new Map<T, THREE.Object3D>();
  for (const id of names) {
    const module = scene.getObjectByName(id);
    if (!module?.getObjectByProperty('isMesh', true)) {
      throw new Error(`Thiếu hình học mô-đun ${id} trong ${url.pathname}`);
    }
    kit.set(id, module);
  }
  return kit;
}

export async function loadVerdantScenery(base: URL) {
  try {
    return await loadKit(new GLTFLoader(), new URL('verdant-scenery.glb', base), VERDANT_MODULES);
  } catch (error) {
    console.warn('Đấu trường Verdant: dùng phông nền dự phòng.', error);
    return undefined;
  }
}

export async function loadModels(base: URL, arena: boolean): Promise<Models3d> {
  const loader = new GLTFLoader();
  const standardKit = async () => ({
    kit: await loadKit(loader, new URL('terrain-kit.glb', base), KIT_PARTS),
    terrain: 'standard' as const,
  });
  const verdantKit = async () => {
    try {
      const kit = await loadKit(loader, new URL('verdant-kit.glb', base), KIT_PARTS);
      return { kit, terrain: 'verdant' as const };
    } catch (error) {
      console.warn('Đấu trường Verdant: dùng địa hình mẫu dự phòng.', error);
      return standardKit();
    }
  };
  const [kai, terrain] = await Promise.all([
    loader.loadAsync(new URL('kai.glb', base).href),
    arena ? verdantKit() : standardKit(),
  ]);
  for (const clip of CLIPS) {
    if (!kai.animations.some((animation) => animation.name === clip))
      throw new Error(`Thiếu hoạt ảnh Kai ${clip}`);
  }
  if (!kai.scene.getObjectByName('Muzzle')) throw new Error('Thiếu điểm nòng Arc Cannon trên Kai');
  return { kai, ...terrain };
}

export class KaiActor {
  readonly root = new THREE.Group();
  private readonly mixer: THREE.AnimationMixer | undefined;
  private readonly actions = new Map<string, THREE.AnimationAction>();
  private readonly socket: THREE.Object3D | undefined;
  private readonly flash = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.13),
    new THREE.MeshBasicMaterial({ color: 0xbefff2, transparent: true }),
  );
  private current: KaiClip | undefined;
  private previousShots = 0;
  private flashTime = 0;

  constructor(model: GLTF | undefined) {
    if (model) {
      this.root.add(model.scene);
      this.socket = model.scene.getObjectByName('Muzzle');
      this.mixer = new THREE.AnimationMixer(model.scene);
      for (const animation of model.animations) {
        const action = this.mixer.clipAction(animation);
        if (animation.name !== 'Idle' && animation.name !== 'Run') {
          action.setLoop(THREE.LoopOnce, 1);
          action.clampWhenFinished = true;
        }
        this.actions.set(animation.name, action);
      }
    } else {
      const material = new THREE.MeshStandardMaterial({ color: 0xd5e0e7, roughness: 0.8 });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.89, 4, 8), material);
      body.position.y = 0.76;
      const arrow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.21, 0.21), material);
      arrow.position.set(0.16, 1.05, 0.34);
      this.root.add(body, arrow);
    }
    this.flash.visible = false;
    if (this.socket) this.socket.add(this.flash);
    else {
      this.flash.position.set(0.17, 1.05, 0.47);
      this.root.add(this.flash);
    }
  }

  update(world: PrototypeRoom, dt: number, snap: boolean, previewYaw?: number, rigPaused = false) {
    const p = world.position;
    this.root.position.set(p.x, p.y, p.z);
    const yaw = previewYaw ?? Math.atan2(world.facing.x, world.facing.z);
    const difference = yaw - this.root.rotation.y;
    this.root.rotation.y += snap
      ? difference
      : Math.atan2(Math.sin(difference), Math.cos(difference)) * (1 - Math.exp(-16 * dt));
    const clip = world.clip;
    if (this.current !== clip) {
      if (this.current) this.actions.get(this.current)?.fadeOut(0.085);
      this.actions.get(clip)?.reset().fadeIn(0.085).play();
      this.current = clip;
    }
    // Pause only the authored pose clock; the muzzle cue keeps its existing lifetime.
    if (!rigPaused) this.mixer?.update(dt);
    if (world.shots > this.previousShots) this.flashTime = 0.09;
    this.previousShots = world.shots;
    this.flashTime = Math.max(0, this.flashTime - dt);
    this.flash.visible = this.flashTime > 0;
    this.flash.material.opacity = this.flashTime / 0.09;
    this.root.visible = world.respawnLeft <= 0;
  }

  resetShotFlash() {
    // A new room starts its shot counter at zero, even before its first render.
    this.previousShots = 0;
    this.flashTime = 0;
    this.flash.visible = false;
  }

  restartPose() {
    // Start a fresh Idle blend, not the pose or scheduled fades of the previous run.
    const idle = this.actions.get('Idle');
    if (!idle) return;
    this.mixer?.stopAllAction();
    idle.reset().setEffectiveWeight(1).play();
    this.current = 'Idle';
  }

  get snapshot() {
    return {
      currentClip: this.current ?? null,
      mixerTime: this.mixer?.time ?? null,
      rootVisible: this.root.visible,
      rootPosition: this.root.position.toArray() as [number, number, number],
      yaw: this.root.rotation.y,
      shotFlash: {
        visible: this.flash.visible,
        remainingSeconds: this.flashTime,
        opacity: this.flash.material.opacity,
        previousShots: this.previousShots,
      },
      actions: Array.from(this.actions, ([clip, action]) => ({
        clip,
        time: action.time,
        effectiveWeight: action.getEffectiveWeight(),
        enabled: action.enabled,
        paused: action.paused,
        running: action.isRunning(),
      })),
    };
  }

  get barrel(): THREE.Vector3 {
    return this.flash.getWorldPosition(new THREE.Vector3());
  }
}
