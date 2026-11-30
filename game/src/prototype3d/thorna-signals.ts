import * as THREE from 'three';
import type { ThornaRoom } from '../logic/prototype3d/thorna-room';
import { THORNA_SIGNAL } from './thorna-actor';

type Zone = ThornaRoom['zones'][number];

function ground<T extends THREE.BufferGeometry>(geometry: T): T {
  geometry.rotateX(Math.PI / 2);
  return geometry;
}

function overlay(opacity: number) {
  return new THREE.MeshBasicMaterial({
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

function floorMesh<T extends THREE.BufferGeometry>(geometry: T, material: THREE.MeshBasicMaterial) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 2;
  return mesh;
}

export class ThornaSignals {
  readonly root = new THREE.Group();
  private readonly fill = overlay(0.22);
  private readonly rim = overlay(0.9);
  private readonly accent = overlay(0.68);
  private readonly surge = new THREE.MeshStandardMaterial({
    roughness: 0.53,
    emissiveIntensity: 0.62,
    color: 0x534024,
  });
  private readonly laneFill = ground(new THREE.PlaneGeometry(1, 1));
  private readonly halfFill = ground(new THREE.CircleGeometry(1, 16, 0, Math.PI));
  private readonly halfRim = ground(new THREE.RingGeometry(0.84, 1, 16, 1, 0, Math.PI));
  private readonly circle = ground(new THREE.CircleGeometry(1, 36));
  private readonly ring = ground(new THREE.RingGeometry(0.84, 1, 36));
  private readonly rootSpike = new THREE.ConeGeometry(0.53, 1, 6);
  private readonly flower = new THREE.IcosahedronGeometry(0.52, 0);
  private readonly whip = new THREE.BoxGeometry(1, 1, 1);
  private readonly thorn = new THREE.IcosahedronGeometry(0.17, 0);
  private readonly thornLight = new THREE.MeshBasicMaterial({ color: 0xffca76 });
  private readonly footprints: ReturnType<ThornaSignals['makeFootprint']>[] = [];
  private readonly shots: THREE.Mesh[] = [];

  constructor() {
    this.root.name = 'ThornaSignals';
  }

  private makeFootprint() {
    const root = new THREE.Group();
    const circle = new THREE.Group();
    const disk = floorMesh(this.circle, this.fill);
    const edge = floorMesh(this.ring, this.rim);
    const inner = floorMesh(this.ring, this.accent);
    const center = floorMesh(this.circle, this.accent);
    edge.position.y = 0.002;
    inner.position.y = 0.003;
    center.position.y = 0.003;
    center.scale.set(0.14, 1, 0.14);
    const spike = new THREE.Mesh(this.rootSpike, this.surge);
    const seed = new THREE.Mesh(this.flower, this.surge);
    circle.add(disk, edge, inner, center, spike, seed);

    const lane = new THREE.Group();
    const band = floorMesh(this.laneFill, this.fill);
    const line = floorMesh(this.laneFill, this.accent);
    const sides = [floorMesh(this.laneFill, this.rim), floorMesh(this.laneFill, this.rim)] as const;
    const caps = [-1, 1].map((side) => {
      const cap = new THREE.Group();
      cap.rotation.y = side < 0 ? Math.PI : 0;
      const capRim = floorMesh(this.halfRim, this.rim);
      capRim.position.y = 0.002;
      cap.add(floorMesh(this.halfFill, this.fill), capRim);
      return cap;
    });
    const raisedVine = new THREE.Mesh(this.whip, this.surge);
    line.position.y = 0.003;
    lane.add(band, line, ...sides, ...caps, raisedVine);
    root.add(circle, lane);
    this.root.add(root);
    return { root, circle, inner, center, spike, seed, lane, band, line, sides, caps, raisedVine };
  }

  get visibleZones() {
    return this.footprints.filter(({ root }) => root.visible).length;
  }

  get visibleThorns() {
    return this.shots.filter(({ visible }) => visible).length;
  }

  update(room: ThornaRoom) {
    const { boss, zones, thorns } = room;
    const progress = THREE.MathUtils.clamp(boss.progress, 0, 1);
    const strike = boss.state === 'active';
    const zonesVisible = boss.state === 'telegraph' || strike;
    const attack = boss.attack;
    if (attack) {
      const color = THORNA_SIGNAL[attack];
      this.fill.color.setHex(color);
      this.rim.color.setHex(color);
      this.accent.color.setHex(color);
      this.surge.emissive.setHex(color);
    }
    this.fill.opacity = strike ? 0.36 : 0.18 + progress * 0.19;
    this.rim.opacity = strike ? 1 : 0.92;
    this.accent.opacity = strike ? 0.92 : 0.55 + progress * 0.35;

    const count = zonesVisible ? zones.length : 0;
    while (this.footprints.length < count) this.footprints.push(this.makeFootprint());
    for (const [i, footprint] of this.footprints.entries()) {
      const zone = i < count ? zones[i] : undefined;
      footprint.root.visible = zone !== undefined;
      if (zone) this.placeFootprint(footprint, zone, boss.position.y, attack, strike, progress);
    }

    while (this.shots.length < thorns.length) {
      const shot = new THREE.Mesh(this.thorn, this.thornLight);
      shot.scale.setScalar(1.17);
      this.root.add(shot);
      this.shots.push(shot);
    }
    for (const [i, shot] of this.shots.entries()) {
      const thorn = thorns[i];
      shot.visible = thorn !== undefined;
      if (!thorn) continue;
      const { x, y, z } = thorn.position;
      shot.position.set(x, y, z);
      shot.rotation.set(room.elapsed * 5, i + room.elapsed * 3, i * 0.6);
    }
  }

  private placeFootprint(
    graphic: ReturnType<ThornaSignals['makeFootprint']>,
    zone: Zone,
    floorY: number,
    attack: ThornaRoom['boss']['attack'],
    strike: boolean,
    progress: number,
  ) {
    const { root, circle, lane } = graphic;
    const elevation = floorY + 0.037;
    circle.visible = zone.kind === 'circle';
    lane.visible = zone.kind === 'lane';
    if (zone.kind === 'circle') {
      root.position.set(zone.x, elevation, zone.z);
      root.rotation.y = 0;
      circle.scale.set(zone.radius, 1, zone.radius);
      const bloom = attack === 'bloom';
      const innerScale = bloom ? 0.28 + progress * 0.24 : 0.54;
      graphic.inner.scale.set(innerScale, 1, innerScale);
      graphic.center.visible = bloom;
      graphic.spike.visible = strike && !bloom;
      graphic.seed.visible = strike && bloom;
      if (strike && bloom) {
        graphic.seed.position.y = 0.44 + 0.63 * (1 - progress);
        graphic.seed.scale.setScalar(0.36 + 0.6 * Math.sin(progress * Math.PI));
        graphic.seed.rotation.y = progress * 2.5;
      } else if (strike) {
        const height = Math.max(0.04, 1.5 * Math.sin(Math.min(1, progress * 1.28) * Math.PI));
        graphic.spike.position.y = height / 2;
        graphic.spike.scale.set(0.7, height, 0.7);
        graphic.spike.rotation.y = 0.32;
      }
      return;
    }

    const dx = zone.endX - zone.x;
    const dz = zone.endZ - zone.z;
    const length = Math.hypot(dx, dz);
    const width = 2 * zone.halfWidth;
    root.position.set(zone.x + dx / 2, elevation, zone.z + dz / 2);
    root.rotation.y = Math.atan2(dx, dz);
    graphic.band.scale.set(width, 1, length);
    graphic.line.scale.set(width * (attack === 'thorns' ? 0.21 : 0.065), 1, length);
    for (const [i, side] of graphic.sides.entries()) {
      side.position.set((i === 0 ? -1 : 1) * zone.halfWidth * 0.92, 0.002, 0);
      side.scale.set(width * 0.08, 1, length);
    }
    for (const [i, cap] of graphic.caps.entries()) {
      cap.position.z = ((i === 0 ? -1 : 1) * length) / 2;
      cap.scale.set(zone.halfWidth, 1, zone.halfWidth);
    }
    graphic.raisedVine.visible = strike && attack === 'lash';
    if (graphic.raisedVine.visible) {
      graphic.raisedVine.position.set(
        THREE.MathUtils.lerp(-zone.halfWidth * 0.72, zone.halfWidth * 0.72, progress),
        0.25,
        0,
      );
      graphic.raisedVine.scale.set(Math.min(0.33, width), 0.31, length);
      graphic.raisedVine.rotation.x = -0.03;
    }
  }
}
