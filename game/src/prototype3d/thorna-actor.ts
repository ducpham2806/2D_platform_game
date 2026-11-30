import * as THREE from 'three';
import type { ThornaRoom } from '../logic/prototype3d/thorna-room';
import type { ThornaAsset } from './thorna-asset';

export const THORNA_SIGNAL = {
  thorns: 0xffb65c,
  lash: 0xff8b5b,
  roots: 0xffda72,
  bloom: 0xe6a0ff,
} as const;

function fallback(): ThornaAsset {
  const root = new THREE.Group();
  const crown = new THREE.Group();
  const coreFocus = new THREE.Object3D();
  const bark = new THREE.MeshStandardMaterial({ color: 0x536254, roughness: 0.95 });
  const shell = new THREE.MeshStandardMaterial({ color: 0x64856a, roughness: 0.64 });
  const core = new THREE.MeshStandardMaterial({
    color: 0xe8fb8b,
    emissive: 0xe8fb8b,
    emissiveIntensity: 1,
  });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.71, 2.12, 6), bark);
  body.position.y = 1.06;
  const heart = new THREE.Mesh(new THREE.IcosahedronGeometry(0.33, 0), core);
  heart.position.set(0, 1.45, 0.6);
  const face = new THREE.Mesh(new THREE.IcosahedronGeometry(0.63, 0), shell);
  face.position.set(0, 1.84, 0.17);
  coreFocus.position.copy(heart.position);
  crown.position.y = 2.08;
  for (let i = -1; i <= 1; i++) {
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.27, 1.12, 4), shell);
    blade.position.set(i * 0.31, 0.52, -0.04);
    blade.rotation.z = -i * 0.45;
    crown.add(blade);
  }
  const left = new THREE.Group();
  const right = new THREE.Group();
  for (const [side, vine] of [
    [-1, left],
    [1, right],
  ] as const) {
    vine.position.set(side * 0.55, 1.73, 0);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.25, 1.15, 5), bark);
    arm.position.set(side * 0.14, -0.48, 0.19);
    arm.rotation.set(-0.32, 0, side * 0.32);
    vine.add(arm);
  }
  root.add(body, face, heart, coreFocus, crown, left, right);
  return { root, crown, vines: [left, right], coreFocus, shell: [shell], core: [core] };
}

function storeMaterial(material: THREE.MeshStandardMaterial) {
  return {
    material,
    color: material.color.clone(),
    glow: material.emissive.clone(),
    intensity: material.emissiveIntensity,
  };
}

/** Tán và dây của GLB xoay theo bước mô phỏng, kể cả lúc giữ hình khi tạm dừng. */
export class ThornaActor {
  readonly root = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly asset: ThornaAsset;
  private readonly authored: boolean;
  private readonly baseCrown: THREE.Euler;
  private readonly baseSpread: THREE.Vector3;
  private readonly baseVines: readonly [THREE.Euler, THREE.Euler];
  private readonly shell: ReturnType<typeof storeMaterial>[];
  private readonly core: ReturnType<typeof storeMaterial>[];
  private readonly coreLight = new THREE.PointLight(0xd4f48d, 2.4, 5.5);
  private readonly cueColor = new THREE.Color();
  private idleTime = 0;

  constructor(model: ThornaAsset | undefined) {
    this.authored = model !== undefined;
    this.root.name = this.authored ? 'ThornaGLB' : 'ThornaFallback';
    this.asset = model ?? fallback();
    this.baseCrown = this.asset.crown.rotation.clone();
    this.baseSpread = this.asset.crown.scale.clone();
    this.baseVines = [this.asset.vines[0].rotation.clone(), this.asset.vines[1].rotation.clone()];
    this.shell = this.asset.shell.map(storeMaterial);
    this.core = this.asset.core.map(storeMaterial);
    this.asset.coreFocus.add(this.coreLight);
    this.body.add(this.asset.root);
    this.root.add(this.body);
  }

  get snapshot() {
    return {
      asset: this.authored ? 'glb' : 'fallback',
      footY: this.root.position.y,
      yaw: this.root.rotation.y,
      lean: this.body.rotation.x,
      crown: this.asset.crown.rotation.toArray().slice(0, 3),
      spread: this.asset.crown.scale.x,
      vines: this.asset.vines.map(({ rotation }) => rotation.toArray().slice(0, 3)),
      core: this.core[0]?.material.emissive.getHex(),
    };
  }

  update(boss: ThornaRoom['boss'], elapsed: number, dt: number, snap: boolean, preview: boolean) {
    this.idleTime = preview ? (snap ? 0 : this.idleTime + dt) : 0;
    const time = preview ? this.idleTime : elapsed;
    const progress = THREE.MathUtils.clamp(boss.progress, 0, 1);
    const windup = boss.state === 'telegraph';
    const strike = boss.state === 'active';
    const stunned = boss.state === 'stunned';
    const death = boss.state === 'dead' ? progress : 0;
    const w = windup ? progress * progress * (3 - 2 * progress) : strike ? (1 - progress) ** 5 : 0;
    const impact = strike ? Math.sin(progress * Math.PI) : 0;
    const rest = boss.state === 'recover' ? 1 - progress : 0;
    const breathing = boss.state === 'dead' ? 0 : Math.sin(time * 2.5) * 0.055;

    this.root.position.set(boss.position.x, boss.position.y, boss.position.z);
    this.root.rotation.y = Math.atan2(boss.facing.x, boss.facing.z);

    const isLash = boss.attack === 'lash';
    const isRoots = boss.attack === 'roots';
    const isBloom = boss.attack === 'bloom';
    const pull = isBloom ? 0.14 : 0.24;
    this.body.rotation.x = breathing - pull * w + impact * (isRoots ? 0.38 : 0.24) - 0.48 * death;
    this.body.rotation.z = breathing * 0.5 + (isLash ? 0.19 * (w - impact) : 0) + 0.21 * death;
    this.body.position.y = -0.16 * (isBloom ? w : 0) - 0.58 * death;

    const crown = this.asset.crown;
    crown.rotation.x = this.baseCrown.x + breathing - 0.31 * w + 0.43 * impact + 0.45 * death;
    crown.rotation.y = this.baseCrown.y + Math.sin(time * 1.25) * 0.16 * (1 - death) + 0.27 * w;
    crown.rotation.z = this.baseCrown.z + (stunned ? -0.28 : 0) + 0.4 * death;
    const spread = 1 + (isBloom ? -0.29 * w + 0.28 * impact + 0.08 * rest : 0) - 0.2 * death;
    crown.scale.copy(this.baseSpread);
    crown.scale.x *= spread;
    crown.scale.z *= spread;

    for (const side of [0, 1] as const) {
      const sign = side === 0 ? -1 : 1;
      const vine = this.asset.vines[side];
      const base = this.baseVines[side];
      const swing = Math.sin(time * 2.8 + sign) * 0.13 * (1 - death);
      vine.rotation.x = base.x + swing + 0.56 * w - 0.96 * impact - 0.1 * rest;
      vine.rotation.y = base.y + sign * (isLash ? 0.78 * w - 1.08 * impact : 0.16 * w);
      vine.rotation.z = base.z + sign * (0.3 * w + 0.18 * impact + 0.33 * death);
    }

    const warning = windup || strike;
    const accent =
      warning && boss.attack ? THORNA_SIGNAL[boss.attack] : stunned ? 0x9be7ff : 0xd4f48d;
    this.cueColor.setHex(accent);
    const charge = warning ? 0.45 + 0.45 * w + 0.34 * impact : stunned ? 0.52 : 0;
    const hit = warning || boss.flash <= 0 ? 0 : 0.27;
    for (const item of this.shell) {
      item.material.color.copy(item.color).lerp(this.cueColor, charge * 0.36 + hit);
      item.material.emissive.copy(item.glow).lerp(this.cueColor, charge);
      item.material.emissiveIntensity = item.intensity + 0.18 * charge;
    }
    for (const item of this.core) {
      item.material.emissive.copy(item.glow).lerp(this.cueColor, warning ? 1 : charge + hit);
      item.material.emissiveIntensity = (item.intensity + 1.44 * charge + hit) * (1 - 0.92 * death);
    }
    this.coreLight.color.copy(this.cueColor);
    this.coreLight.intensity = (2.4 + 3.5 * charge) * (1 - death);
  }
}
