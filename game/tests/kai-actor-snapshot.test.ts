import { readFileSync } from 'node:fs';
import { AnimationMixer, Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parsePrototype3d } from '@/core/prototype3d-config';
import { PrototypeRoom } from '@/logic/prototype3d/room';
import { KaiActor } from '@/prototype3d/models';
import roomData from '../../03-Data/prototype3d.json';

const config = parsePrototype3d(roomData);

async function authoredActor() {
  const bytes = readFileSync(new URL('../public/assets/prototype3d/kai.glb', import.meta.url));
  const model = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '');
  return new KaiActor(model);
}

function poseOf(root: Object3D) {
  const pose: number[][] = [];
  root.traverse((object) => {
    pose.push([
      ...object.position.toArray(),
      ...object.quaternion.toArray(),
      ...object.scale.toArray(),
      ...object.matrix.toArray(),
      ...object.matrixWorld.toArray(),
    ]);
  });
  return pose;
}

afterEach(() => vi.restoreAllMocks());

describe('Kai runtime pose snapshot', () => {
  it('reports the gray fallback without inventing an authored mixer or actions', () => {
    const actor = new KaiActor(undefined);
    expect(actor.snapshot).toEqual({
      currentClip: null,
      mixerTime: null,
      rootVisible: true,
      rootPosition: [0, 0, 0],
      yaw: 0,
      shotFlash: { visible: false, remainingSeconds: 0, opacity: 1, previousShots: 0 },
      actions: [],
    });
    const world = new PrototypeRoom(config);
    Object.assign(world.position, { x: 2, y: 3, z: 4 });
    world.respawnLeft = 1;
    world.shots = 3;
    actor.update(world, 0.02, true, 0.7);
    const snapshot = actor.snapshot;
    expect(snapshot).toMatchObject({
      currentClip: 'Idle',
      mixerTime: null,
      rootVisible: false,
      rootPosition: [2, 3, 4],
      yaw: 0.7,
      shotFlash: { visible: true, previousShots: 3 },
      actions: [],
    });
    expect(snapshot.shotFlash.remainingSeconds).toBeCloseTo(0.07);
    expect(snapshot.shotFlash.opacity).toBeCloseTo(0.07 / 0.09);
  });

  it('copies serializable root, flash and action values from the actual runtime GLB', async () => {
    const actor = await authoredActor();
    const world = new PrototypeRoom(config);
    actor.update(world, 0.2, true);
    world.shotCue = 1;
    world.shots = 1;
    actor.update(world, 0.01, true, 0.75);
    const pristine = actor.snapshot;
    const exposed = actor.snapshot;
    expect(exposed.currentClip).toBe('Shoot');
    expect(exposed.mixerTime).toBeCloseTo(0.21);
    expect(exposed.actions.map(({ clip }) => clip)).toEqual([
      'Idle',
      'Run',
      'Jump',
      'Fall',
      'Land',
      'Dash',
      'Shoot',
    ]);
    expect(exposed.actions.find(({ clip }) => clip === 'Shoot')).toMatchObject({
      time: 0.01,
      enabled: true,
      paused: false,
      running: true,
    });
    expect(JSON.parse(JSON.stringify(exposed))).toEqual(exposed);
    expect(exposed.rootPosition).not.toBe(pristine.rootPosition);
    expect(exposed.shotFlash).not.toBe(pristine.shotFlash);
    expect(exposed.actions).not.toBe(pristine.actions);
    expect(exposed.actions[0]).not.toBe(pristine.actions[0]);

    exposed.rootPosition[0] = 999;
    exposed.currentClip = 'Dash';
    exposed.mixerTime = -1;
    exposed.yaw = -1;
    exposed.rootVisible = false;
    Object.assign(exposed.shotFlash, {
      visible: false,
      remainingSeconds: 999,
      opacity: 999,
      previousShots: 999,
    });
    Object.assign(exposed.actions[0]!, {
      clip: 'mutated',
      time: 999,
      effectiveWeight: 999,
      enabled: false,
      paused: true,
      running: false,
    });
    exposed.actions.splice(1);
    expect(actor.snapshot).toEqual(pristine);
    expect(actor.root.position.toArray()).toEqual(pristine.rootPosition);
    expect(actor.root.rotation.y).toBe(pristine.yaw);
    expect(actor.root.visible).toBe(pristine.rootVisible);
  });

  it('does not advance the mixer, sample poses or update world matrices when read', async () => {
    const actor = await authoredActor();
    const world = new PrototypeRoom(config);
    world.velocity.x = 1;
    actor.update(world, 0.17, true);
    const before = actor.snapshot;
    const pose = poseOf(actor.root);
    const mixerUpdate = vi.spyOn(AnimationMixer.prototype, 'update');
    const matrixUpdate = vi.spyOn(Object3D.prototype, 'updateMatrixWorld');
    for (let read = 0; read < 20; read += 1) expect(actor.snapshot).toEqual(before);
    expect(poseOf(actor.root)).toEqual(pose);
    expect(mixerUpdate).not.toHaveBeenCalled();
    expect(matrixUpdate).not.toHaveBeenCalled();
  });

  it('observes a frozen authored clock during pause while the existing flash expires', async () => {
    const actor = await authoredActor();
    const world = new PrototypeRoom(config);
    world.shotCue = 1;
    world.shots = 1;
    actor.update(world, 0.01, true);
    const before = actor.snapshot;
    const pose = poseOf(actor.root);
    actor.update(world, 0.02, false, undefined, true);
    const paused = actor.snapshot;
    expect(paused.mixerTime).toBe(before.mixerTime);
    expect(paused.actions).toEqual(before.actions);
    expect(poseOf(actor.root)).toEqual(pose);
    expect(paused.shotFlash.remainingSeconds).toBeCloseTo(0.06);
    expect(paused.shotFlash.opacity).toBeCloseTo(0.06 / 0.09);
    expect(paused.shotFlash.visible).toBe(true);
    actor.update(world, 0.1, false, undefined, true);
    expect(actor.snapshot).toMatchObject({
      mixerTime: before.mixerTime,
      actions: before.actions,
      shotFlash: { visible: false, remainingSeconds: 0, opacity: 0, previousShots: 1 },
    });
    expect(poseOf(actor.root)).toEqual(pose);
    actor.update(world, 0.02, false);
    expect(actor.snapshot.mixerTime).toBeCloseTo(0.03);
    expect(actor.snapshot.actions.find(({ clip }) => clip === 'Shoot')?.time).toBeCloseTo(0.03);
  });

  it('reports retry action resets and shot-counter reset without rewinding mixer time', async () => {
    const actor = await authoredActor();
    const world = new PrototypeRoom(config);
    actor.update(world, 0.12, true);
    world.velocity.x = 1;
    actor.update(world, 0.04, false);
    world.shotCue = 1;
    world.shots = 4;
    actor.update(world, 0.01, false);
    const before = actor.snapshot;
    expect(before.shotFlash.visible).toBe(true);
    expect(before.actions.filter(({ running }) => running).length).toBeGreaterThan(1);
    actor.restartPose();
    actor.resetShotFlash();
    const reset = actor.snapshot;
    expect(reset.currentClip).toBe('Idle');
    expect(reset.mixerTime).toBe(before.mixerTime);
    expect(reset.actions.find(({ clip }) => clip === 'Idle')).toEqual({
      clip: 'Idle',
      time: 0,
      effectiveWeight: 1,
      enabled: true,
      paused: false,
      running: true,
    });
    expect(reset.actions.filter(({ running }) => running).map(({ clip }) => clip)).toEqual([
      'Idle',
    ]);
    expect(reset.actions.every(({ time }) => time === 0)).toBe(true);
    expect(reset.shotFlash).toEqual({
      visible: false,
      remainingSeconds: 0,
      opacity: before.shotFlash.opacity,
      previousShots: 0,
    });

    const fresh = new PrototypeRoom(config);
    fresh.shotCue = 1;
    fresh.shots = 1;
    actor.update(fresh, 0.01, true);
    expect(actor.snapshot.shotFlash).toMatchObject({ visible: true, previousShots: 1 });
    expect(actor.snapshot.shotFlash.remainingSeconds).toBeCloseTo(0.08);
    expect(actor.snapshot.mixerTime).toBeCloseTo(before.mixerTime! + 0.01);
  });
});
