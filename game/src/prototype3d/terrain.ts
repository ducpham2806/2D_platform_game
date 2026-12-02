import * as THREE from 'three';
import type { Position3, Prototype3dConfig } from '../core/prototype3d-config';
import type {
  VerdantClimateAnimation,
  VerdantModule,
  VerdantPlacement,
  VerdantServiceAnimation,
  VerdantWaterAnimation,
} from '../core/thorna-arena-config';
import { platformUnder } from '../logic/prototype3d/geometry';
import type { KitPart, Models3d } from './models';
import { VerdantClimate } from './verdant-climate';
import { VerdantService } from './verdant-service';
import { VerdantWaterEffects } from './verdant-water';

type Placement = Position3 & {
  width: number;
  depth: number;
  height: number;
  yaw?: number;
};

export interface ArenaBackdrop {
  modules: ReadonlyMap<VerdantModule, THREE.Object3D> | undefined;
  placements: readonly VerdantPlacement[];
  serviceAnimation: VerdantServiceAnimation | undefined;
  climateAnimation: VerdantClimateAnimation | undefined;
  waterAnimation: VerdantWaterAnimation | undefined;
}

const COLORS: Record<KitPart, number> = {
  Floor: 0x426270,
  Platform: 0x69818a,
  Edge: 0x93afba,
  Wall: 0x546773,
};

function fallbackDeckPart(id: KitPart) {
  const geometry = new THREE.BoxGeometry(1, id === 'Wall' ? 1 : 0.18, 1);
  geometry.translate(0, id === 'Wall' ? 0.5 : -0.09, 0);
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: COLORS[id] }));
}

function placeModel(group: THREE.Group, template: THREE.Object3D, p: Placement) {
  const model = template.clone();
  model.position.set(p.x, p.y, p.z);
  model.rotation.y = p.yaw ?? 0;
  model.scale.set(p.width, p.height, p.depth);
  group.add(model);
  return model;
}

function placePart(
  group: THREE.Group,
  template: THREE.Object3D,
  placements: Placement[],
  waterSurface?: { name: string; shader: THREE.ShaderMaterial },
) {
  if (placements.length === 0) return;
  template.updateWorldMatrix(true, true);
  const inverse = template.matrixWorld.clone().invert();
  const dummy = new THREE.Object3D();
  const matrix = new THREE.Matrix4();
  template.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    const local = new THREE.Matrix4().multiplyMatrices(inverse, part.matrixWorld);
    const material =
      waterSurface && !Array.isArray(part.material) && part.material.name === waterSurface.name
        ? waterSurface.shader
        : part.material;
    const batch = new THREE.InstancedMesh(part.geometry, material, placements.length);
    for (const [i, p] of placements.entries()) {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.y = p.yaw ?? 0;
      dummy.scale.set(p.width, p.height, p.depth);
      dummy.updateMatrix();
      batch.setMatrixAt(i, matrix.multiplyMatrices(dummy.matrix, local));
    }
    batch.receiveShadow = true;
    batch.computeBoundingSphere();
    group.add(batch);
  });
}

function deckPieces(config: Prototype3dConfig) {
  const tiles: Record<KitPart, Placement[]> = { Floor: [], Platform: [], Edge: [], Wall: [] };
  for (const p of config.platforms) {
    const cols = Math.ceil(p.width / 3.25),
      rows = Math.ceil(p.depth / 3.25);
    const width = p.width / cols,
      depth = p.depth / rows;
    for (let c = 0; c < cols; c++)
      for (let r = 0; r < rows; r++) {
        tiles[p.kind === 'floor' ? 'Floor' : 'Platform'].push({
          x: p.x - p.width / 2 + (c + 0.5) * width,
          y: p.y,
          z: p.z - p.depth / 2 + (r + 0.5) * depth,
          width,
          depth,
          height: 1.2,
        });
      }
    for (const side of [-1, 1]) {
      tiles.Edge.push({
        x: p.x,
        y: p.y - 0.012,
        z: p.z + side * (p.depth / 2 - 0.13),
        width: p.width,
        depth: 0.24,
        height: 0.72,
      });
      tiles.Edge.push({
        x: p.x + side * (p.width / 2 - 0.12),
        y: p.y - 0.012,
        z: p.z,
        width: 0.24,
        depth: p.depth,
        height: 0.72,
      });
    }
  }
  for (const wall of config.walls) {
    const count = Math.ceil(wall.depth / 2.35);
    const depth = wall.depth / count;
    for (let i = 0; i < count; i++)
      tiles.Wall.push({ ...wall, depth, z: wall.z - wall.depth / 2 + (i + 0.5) * depth });
  }
  return tiles;
}

export function makeTerrain(
  scene: THREE.Scene,
  config: Prototype3dConfig,
  kit: Models3d['kit'] | undefined,
  arena?: ArenaBackdrop,
) {
  const layout = new THREE.Group();
  for (const [id, placements] of Object.entries(deckPieces(config))) {
    if (placements.length > 0) {
      const part = id as KitPart;
      placePart(layout, kit?.get(part) ?? fallbackDeckPart(part), placements);
    }
  }
  scene.add(layout);
  if (arena) return makeArenaBackdrop(scene, config, arena);
  makeUndercroft(scene, config);
  makeRoute(scene, config);
}

function makeArenaBackdrop(scene: THREE.Scene, config: Prototype3dConfig, arena: ArenaBackdrop) {
  const left = Math.min(...config.platforms.map((p) => p.x - p.width / 2));
  const right = Math.max(...config.platforms.map((p) => p.x + p.width / 2));
  const far = Math.min(...config.platforms.map((p) => p.z - p.depth / 2));
  const near = Math.max(...config.platforms.map((p) => p.z + p.depth / 2));
  const floorY = Math.min(...config.platforms.map((p) => p.y)) - 1.15;
  const earth = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 120),
    new THREE.MeshStandardMaterial({ color: 0x152c25, roughness: 0.92 }),
  );
  earth.rotation.x = -Math.PI / 2;
  earth.position.set((left + right) / 2, floorY, (far + near) / 2);
  scene.add(earth);

  if (arena.modules && arena.placements.length) {
    const backdrop = new THREE.Group();
    const water = arena.waterAnimation && new VerdantWaterEffects(arena.waterAnimation);
    const service = arena.serviceAnimation && new VerdantService(arena.serviceAnimation);
    const climate = arena.climateAnimation && new VerdantClimate(arena.climateAnimation);
    if (water?.spray) backdrop.add(water.spray.root);
    if (water?.drainage) backdrop.add(water.drainage.root);
    if (water?.returnFlow) backdrop.add(water.returnFlow.root);
    for (const [name, template] of arena.modules) {
      const placements = arena.placements
        .filter((prop) => prop.module === name)
        .map(({ x, y, z, yawDeg, scale }) => ({
          x,
          y,
          z,
          yaw: THREE.MathUtils.degToRad(yawDeg),
          width: scale,
          height: scale,
          depth: scale,
        }));
      if (water && (name === 'WaterPump' || name === 'WaterValve')) {
        const pivot = name === 'WaterPump' ? 'PumpRotor' : 'ValveHandwheel';
        if (template.getObjectByName(pivot)) {
          for (const p of placements) {
            const model = placeModel(backdrop, template, p);
            water.bind(name, model.getObjectByName(pivot)!);
          }
          continue;
        }
      }
      if (service && (name === 'ServiceGate' || name === 'ServiceCabinet')) {
        for (const p of placements) service.bind(placeModel(backdrop, template, p));
        continue;
      }
      if (climate && name === 'CirculationFan' && template.getObjectByName('CirculationRotor')) {
        for (const p of placements) {
          const model = placeModel(backdrop, template, p);
          climate.bind(model.getObjectByName('CirculationRotor')!);
        }
        continue;
      }
      if (
        climate &&
        arena.climateAnimation?.roofVent &&
        name === 'RoofVent' &&
        template.getObjectByName('RoofLouver1')
      ) {
        for (const p of placements) climate.bindVent(placeModel(backdrop, template, p));
        continue;
      }
      const waterSurface =
        name === 'DrainChannel' && water
          ? { name: 'Drain water', shader: water.surface }
          : name === 'WaterTank' && water?.tankSurface
            ? { name: 'Tank water', shader: water.tankSurface }
            : undefined;
      placePart(backdrop, template, placements, waterSurface);
    }
    scene.add(backdrop);
    return { water, service, climate };
  }

  // Hàng cây ở phía xa và bên trái sân, tránh cắt qua góc máy bám bên phải.
  const count = 22;
  const pillars = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.54, 0.98, 1, 5),
    new THREE.MeshStandardMaterial({ color: 0x203a31, roughness: 0.95 }),
    count,
  );
  const moss = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.9, 0),
    new THREE.MeshStandardMaterial({ color: 0x355748, roughness: 0.93 }),
    count,
  );
  const prop = new THREE.Object3D();
  for (let i = 0; i < count; i += 1) {
    const offset = ((i * 7) % 5) * 0.46;
    const x = i < 14 ? left - 3 + (i * (right - left + 9)) / 13 : left - 2.8 - offset;
    const z = i < 14 ? far - 3.3 - offset : far + ((i - 13) * (near - far + 3)) / 8;
    const height = 4.8 + ((i * 13) % 9) * 0.47;
    prop.position.set(x, floorY + height / 2, z);
    prop.rotation.set(0.06 * (i % 3), i * 1.3, (i % 2 ? -1 : 1) * 0.13);
    prop.scale.set(0.67 + offset * 0.15, height, 0.7 + offset * 0.15);
    prop.updateMatrix();
    pillars.setMatrixAt(i, prop.matrix);
    prop.position.set(x - 0.4, floorY + height * 0.8, z);
    prop.scale.set(1.5 + offset / 2, 1.1 + offset * 0.3, 1.3);
    prop.updateMatrix();
    moss.setMatrixAt(i, prop.matrix);
  }
  scene.add(pillars, moss);
}

function makeUndercroft(scene: THREE.Scene, config: Prototype3dConfig) {
  const steel = new THREE.MeshStandardMaterial({
    color: 0x233e4a,
    metalness: 0.4,
    roughness: 0.67,
  });
  const dark = new THREE.MeshStandardMaterial({ color: 0x102732, roughness: 0.9 });
  const light = new THREE.MeshBasicMaterial({ color: 0x547f84 });
  const box = new THREE.BoxGeometry(1, 1, 1);
  const support = new THREE.InstancedMesh(box, steel, config.platforms.length * 2);
  const accent = new THREE.InstancedMesh(box, light, config.platforms.length * 2);
  const dummy = new THREE.Object3D();
  let index = 0;
  for (const p of config.platforms) {
    for (const side of [-1, 1]) {
      const x = p.x + side * p.width * 0.34,
        z = p.z;
      dummy.position.set(x, p.y - 2.14, z);
      dummy.scale.set(0.55, 3.8, Math.min(1.8, p.depth * 0.32));
      dummy.updateMatrix();
      support.setMatrixAt(index, dummy.matrix);
      dummy.position.set(x - side * 0.28, p.y - 1.5, z);
      dummy.scale.set(0.045, 0.85, 0.58);
      dummy.updateMatrix();
      accent.setMatrixAt(index++, dummy.matrix);
    }
  }
  scene.add(support, accent);
  const base = new THREE.Mesh(new THREE.PlaneGeometry(240, 330), dark);
  base.rotation.x = -Math.PI / 2;
  base.position.set(0, -7.2, -71);
  scene.add(base);
  const grid = new THREE.GridHelper(280, 74, 0x244957, 0x1c3945);
  grid.position.set(0, -7.16, -72);
  scene.add(grid);
  const buildings = new THREE.InstancedMesh(box, steel, 42);
  for (let i = 0; i < 42; i++) {
    const len = 2.3 + ((i * 29) % 15) * 0.52;
    dummy.position.set(
      (i % 2 === 0 ? -1 : 1) * (20 + ((i * 23) % 13) * 1.1),
      -7 + len / 2,
      7 - i * 4.3,
    );
    dummy.scale.set(1.2 + ((i * 19) % 3), len, 1.3);
    dummy.updateMatrix();
    buildings.setMatrixAt(i, dummy.matrix);
  }
  scene.add(buildings);
}

function makeRoute(scene: THREE.Scene, config: Prototype3dConfig) {
  const points: Position3[] = [
    config.spawn,
    ...config.platforms.map(({ x, y, z }) => ({ x, y, z })),
    config.finish,
  ];
  const arrows: { p: Position3; yaw: number }[] = [];
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1]!,
      to = points[i]!;
    const dx = to.x - from.x,
      dz = to.z - from.z;
    const distance = Math.hypot(dx, dz);
    const count = Math.floor(distance / 3.6);
    for (let j = 1; j <= count; j++) {
      const t = (j - 0.35) / count;
      const p = { x: from.x + dx * t, y: Math.max(from.y, to.y), z: from.z + dz * t };
      const floor = platformUnder(p, config.platforms);
      if (floor) arrows.push({ p: { ...p, y: floor.y }, yaw: Math.atan2(dx, dz) });
    }
  }
  const shape = new THREE.Shape()
    .moveTo(0, 0.4)
    .lineTo(-0.3, -0.02)
    .lineTo(-0.11, -0.02)
    .lineTo(-0.11, -0.24)
    .lineTo(0.11, -0.24)
    .lineTo(0.11, -0.02)
    .lineTo(0.3, -0.02)
    .lineTo(0, 0.4);
  const geometry = new THREE.ShapeGeometry(shape);
  geometry.rotateX(Math.PI / 2);
  const marker = new THREE.InstancedMesh(
    geometry,
    new THREE.MeshBasicMaterial({
      color: 0xf9b663,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    }),
    arrows.length,
  );
  const dummy = new THREE.Object3D();
  for (const [i, { p, yaw }] of arrows.entries()) {
    dummy.position.set(p.x, p.y + 0.012, p.z);
    dummy.rotation.y = yaw;
    dummy.updateMatrix();
    marker.setMatrixAt(i, dummy.matrix);
  }
  scene.add(marker);
}
