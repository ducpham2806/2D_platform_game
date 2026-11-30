import { readFileSync } from 'node:fs';
import { Box3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { parsePrototype3d } from '@/core/prototype3d-config';
import { parseThornaArena } from '@/core/thorna-arena-config';
import { ThornaRoom, type ThornaBoss } from '@/logic/prototype3d/thorna-room';
import { ThornaActor, THORNA_SIGNAL } from '@/prototype3d/thorna-actor';
import { thornaParts } from '@/prototype3d/thorna-asset';
import { ThornaSignals } from '@/prototype3d/thorna-signals';

const read = (name: string) =>
  JSON.parse(
    readFileSync(new URL(`../../03-Data/${name}.json`, import.meta.url), 'utf8'),
  ) as unknown;

function idleBoss(): ThornaBoss {
  return {
    position: { x: 1.2, y: 0.8, z: -2.4 },
    facing: { x: 0, z: 1 },
    hp: 250,
    maxHp: 250,
    phase: 1,
    state: 'idle',
    attack: undefined,
    progress: 0,
    flash: 0,
  };
}

describe('Thorna trong lớp vẽ của đấu trường 3D', () => {
  it('giữ trục +Z, gốc chân và các điểm điều khiển của GLB thật', async () => {
    const model = readFileSync(new URL('../public/assets/prototype3d/thorna.glb', import.meta.url));
    const { scene, animations } = await new GLTFLoader().parseAsync(
      Uint8Array.from(model).buffer,
      '',
    );
    const parts = thornaParts(scene);
    if (!parts) throw new Error('Thorna thiếu điểm xoay hoặc vật liệu lõi');
    const rest = new Box3().setFromObject(scene);
    expect(rest.min.y).toBeCloseTo(0, 6);
    expect(parts.coreFocus.position.z).toBeGreaterThan(0);
    expect(animations).toHaveLength(0);

    const actor = new ThornaActor(parts);
    const boss = idleBoss();
    actor.update(boss, 0, 0, true, false);
    expect(actor.root.position.toArray()).toEqual([1.2, 0.8, -2.4]);
    expect(actor.snapshot).toMatchObject({ asset: 'glb', yaw: 0, footY: 0.8 });
    boss.facing = { x: -1, z: 0 };
    actor.update(boss, 0.2, 0.01, false, false);
    expect(actor.snapshot.yaw).toBeCloseTo(-Math.PI / 2);
    expect(actor.snapshot.footY).toBe(0.8);
  });

  it('khóa tư thế theo giờ trận và khôi phục khi chơi lại', () => {
    const actor = new ThornaActor(undefined);
    const boss = idleBoss();
    actor.update(boss, 0, 0, true, false);
    const resting = actor.snapshot;
    expect(resting.asset).toBe('fallback');
    actor.update(boss, 0.4, 0.016, false, false);
    expect(actor.snapshot.crown).not.toEqual(resting.crown);

    Object.assign(boss, { state: 'telegraph', attack: 'bloom', progress: 0.8, flash: 0.12 });
    actor.update(boss, 0.6, 0.01, false, false);
    const windup = actor.snapshot;
    expect(windup.core).toBe(THORNA_SIGNAL.bloom);
    expect(windup.spread).toBeLessThan(resting.spread);
    expect(windup.vines).not.toEqual(resting.vines);
    actor.update(boss, 0.6, 0.08, false, false);
    expect(actor.snapshot).toEqual(windup);

    Object.assign(boss, { state: 'active', progress: 0.5 });
    actor.update(boss, 0.8, 0.01, false, false);
    expect(actor.snapshot.spread).toBeGreaterThan(resting.spread);
    Object.assign(boss, { state: 'dead', progress: 1 });
    actor.update(boss, 1.6, 0.01, false, false);
    expect(actor.snapshot.lean).toBeLessThan(-0.4);
    expect(actor.snapshot.footY).toBe(resting.footY);

    actor.update(idleBoss(), 0, 0, true, false);
    expect(actor.snapshot).toEqual(resting);
  });

  it('dùng vùng cảnh báo cố định của mô phỏng và bỏ vùng cũ khi đòn kết thúc', () => {
    const room = new ThornaRoom(
      parseThornaArena(read('thorna-arena'), parsePrototype3d(read('prototype3d'))),
    );
    const signals = new ThornaSignals();
    const { boss } = room;
    boss.attack = 'lash';
    boss.state = 'telegraph';
    room.zones = [
      { kind: 'lane', x: -2, z: -3, endX: 2, endZ: 1, halfWidth: 1.5 },
      { kind: 'circle', x: 1.5, z: 2, radius: 1.2 },
    ];
    signals.update(room);
    const [lane, circle] = signals.root.children;
    expect(lane?.position.x).toBeCloseTo(0);
    expect(lane?.position.z).toBeCloseTo(-1);
    expect(lane?.rotation.y).toBeCloseTo(Math.PI / 4);
    expect(circle?.position.toArray()).toEqual([1.5, boss.position.y + 0.037, 2]);
    expect(signals.visibleZones).toBe(2);
    boss.state = 'recover';
    signals.update(room);
    expect(signals.visibleZones).toBe(0);
  });
});
