import { readFileSync } from 'node:fs';
import { Box3, Scene } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { parseBosses } from '@/core/boss-config';
import { TILE_SIZE } from '@/core/constants';
import { ThornaModel } from '@/demo25d/actors';
import { approach, boxCenter, boxFoot, cellCenter, clampCameraX } from '@/demo25d/coords';
import { PALETTE } from '@/demo25d/stage3d';
import { thornaParts } from '@/demo25d/thorna-asset';
import { Boss } from '@/logic/boss/boss';
import { createRng } from '@/logic/rng';
import { TileMap } from '@/logic/tilemap';
import { loadData } from './helpers';

describe('demo 2.5D: đổi tọa độ logic → 3D', () => {
  it('px (y xuống) → ô (y lên), mặt chơi z = 0', () => {
    // Bản đồ 12 hàng × 16 px: hộp 16×32 đứng trên sàn (đáy ở 176 px).
    const box = { x: 32, y: 144, w: 16, h: 32 };
    expect(boxFoot(box, 192, 16)).toEqual({ x: 2.5, y: 1 });
    expect(boxCenter(box, 192, 16)).toEqual({ x: 2.5, y: 2 });
    expect(cellCenter(0, 11, 12)).toEqual({ x: 0.5, y: 0.5 });
    expect(cellCenter(3, 0, 12)).toEqual({ x: 3.5, y: 11.5 });
  });

  it('camera không ra ngoài bản đồ; bản đồ hẹp hơn tầm nhìn thì đứng giữa', () => {
    expect(clampCameraX(1, 8, 40)).toBe(8);
    expect(clampCameraX(39, 8, 40)).toBe(32);
    expect(clampCameraX(20, 8, 40)).toBe(20);
    expect(clampCameraX(3, 12, 20)).toBe(10);
  });

  it('approach tiến dần tới đích, không phụ thuộc số khung', () => {
    const one = approach(0, 10, 4, 0.5);
    let many = 0;
    for (let i = 0; i < 50; i += 1) many = approach(many, 10, 4, 0.01);
    expect(one).toBeCloseTo(many, 6);
    expect(approach(3, 3, 4, 0.1)).toBe(3);
  });
});

it('demo Thorna đọc GLB với gốc chân và dùng lại model khi lượt boss đổi', async () => {
  const file = new URL('../public/assets/prototype3d/thorna.glb', import.meta.url);
  const { scene: model } = await new GLTFLoader().parseAsync(
    Uint8Array.from(readFileSync(file)).buffer,
    '',
  );
  const parts = thornaParts(model);
  expect(parts).toBeDefined();
  if (!parts) throw new Error('GLB thiếu điểm điều khiển Thorna');
  const bounds = new Box3().setFromObject(model);
  expect(bounds.min.y).toBeCloseTo(0, 2);
  expect(bounds.max.y).toBeGreaterThan(2.7);
  expect(bounds.max.y).toBeLessThan(3.5);

  const bossData = parseBosses(loadData().bosses).thorna!;
  const map = TileMap.fromRows(['....', '....', '....', '####'], TILE_SIZE);
  const newBoss = () =>
    new Boss(bossData, map, 2 * TILE_SIZE, 3 * TILE_SIZE, { first: 0, last: 3 }, createRng(1));
  const boss = newBoss();
  const scene = new Scene();
  const actor = new ThornaModel(scene, boss, parts);
  const idleShell = parts.shell.map((mat) => mat.color.getHex());
  const idleCore = parts.core.map((mat) => mat.emissive.getHex());
  const restCrown = parts.crown.scale.clone();

  boss.state = 'telegraph';
  boss.attack = 'bloom';
  boss.telegraphProgress = 0.75;
  actor.update(boss, map, 0, 0);
  expect(parts.crown.scale.x).toBeLessThan(restCrown.x);
  expect(parts.shell.every((mat) => mat.color.getHex() === PALETTE.warn)).toBe(true);
  expect(parts.core.every((mat) => mat.emissive.getHex() === PALETTE.warn)).toBe(true);

  boss.state = 'dead';
  actor.update(boss, map, 1, 1);
  actor.update(boss, map, 1, 0);
  expect(actor.root.position.y).toBeLessThan(1);
  expect(parts.core.every((mat) => mat.emissiveIntensity === 0)).toBe(true);

  actor.update(newBoss(), map, 2, 0);
  expect(scene.children).toEqual([actor.root]);
  expect(actor.root.position.y).toBe(1);
  expect(parts.crown.scale.toArray()).toEqual(restCrown.toArray());
  expect(parts.shell.map((mat) => mat.color.getHex())).toEqual(idleShell);
  expect(parts.core.map((mat) => mat.emissive.getHex())).toEqual(idleCore);
});
