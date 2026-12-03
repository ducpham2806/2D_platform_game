import { describe, expect, it } from 'vitest';
import { parsePrototype3d } from '@/core/prototype3d-config';
import { parseThornaArena } from '@/core/thorna-arena-config';
import { PrototypeRoom, STILL_3D } from '@/logic/prototype3d/room';
import { ThornaRoom } from '@/logic/prototype3d/thorna-room';
import { installOhMyGamePlaytest } from '@/prototype3d/ohmygame-playtest';
import roomData from '../../03-Data/prototype3d.json';
import arenaData from '../../03-Data/thorna-arena.json';

const config = parsePrototype3d(roomData);
const enabled = new URLSearchParams('ohmygamePlaytest=1');
type Target = Parameters<typeof installOhMyGamePlaytest>[0];
type State = ReturnType<Parameters<typeof installOhMyGamePlaytest>[2]>;

function state(world?: PrototypeRoom): State {
  return { phase: 'loading', room: 'prototype-3d', gray: false, low: false, world };
}

describe('OhMyGame snapshot bridge', () => {
  it('leaves ordinary/debug URLs and an existing bridge untouched', () => {
    const target: Target = {};
    for (const query of ['', 'debug=1', 'ohmygamePlaytest=0', 'ohmygamePlaytest=false']) {
      installOhMyGamePlaytest(target, new URLSearchParams(query), () => state());
      expect(target).not.toHaveProperty('__OHMYGAME_PLAYTEST__');
    }
    installOhMyGamePlaytest(target, enabled, () => state());
    const original = target.__OHMYGAME_PLAYTEST__;
    installOhMyGamePlaytest(target, enabled, () => ({ ...state(), phase: 'error' }));
    expect(target.__OHMYGAME_PLAYTEST__).toBe(original);
    expect(Object.keys(original!)).toEqual(['snapshot']);
    expect(Object.isFrozen(original)).toBe(true);
  });

  it('reports loading and failure before a world exists, then reads the latest retry world', () => {
    const target: Target = {};
    let current = state();
    installOhMyGamePlaytest(target, enabled, () => current);
    const read = target.__OHMYGAME_PLAYTEST__!.snapshot;
    expect(read()).toMatchObject({ phase: 'loading', world: null });
    current = { ...current, phase: 'error' };
    expect(read()).toMatchObject({ phase: 'error', world: null });
    const first = new PrototypeRoom(config);
    first.step({ ...STILL_3D, x: 1, jump: true, shoot: true });
    current = { ...current, phase: 'playing', world: first };
    expect(read().world).toMatchObject({ elapsed: config.stepSec, grounded: false, shots: 1 });
    current = { ...current, phase: 'paused' };
    expect(read().phase).toBe('paused');
    current = { ...current, phase: 'playing', world: new PrototypeRoom(config) };
    expect(read().world).toMatchObject({ elapsed: 0, grounded: true, shots: 0 });
  });

  it('serializes real station state and cannot mutate the simulation through returned values', () => {
    const world = new PrototypeRoom(config);
    world.step({ ...STILL_3D, x: 1, shoot: true });
    const target: Target = {};
    installOhMyGamePlaytest(target, enabled, () => ({ ...state(world), phase: 'playing' }));
    const read = target.__OHMYGAME_PLAYTEST__!.snapshot;
    const result = read();
    expect(JSON.parse(JSON.stringify(result))).toEqual(result);
    expect(result.world).toMatchObject({ route: { objective: 'cross' }, arena: null });
    const position = { ...world.position };
    const velocity = { ...world.velocity };
    const boltPosition = { ...world.bolts[0]!.position };
    result.world!.position.x = 999;
    result.world!.velocity.y = 999;
    result.world!.facing.z = 999;
    result.world!.bolts[0]!.position.y = 999;
    expect(world.position).toEqual(position);
    expect(world.velocity).toEqual(velocity);
    expect(world.facing.z).not.toBe(999);
    expect(world.bolts[0]!.position).toEqual(boltPosition);
    expect(read().world!.position).toEqual(position);
  });

  it('reports Thorna telegraphs, boss health and outcome without leaking live references', () => {
    const world = new ThornaRoom(parseThornaArena(arenaData, config));
    for (let i = 0; i < 600 && world.boss.state !== 'telegraph'; i++) world.step(STILL_3D);
    expect(world.boss.state).toBe('telegraph');
    const target: Target = {};
    installOhMyGamePlaytest(target, enabled, () => ({
      ...state(world),
      phase: world.finished ? 'finished' : 'playing',
      room: 'thorna-arena',
    }));
    const read = target.__OHMYGAME_PLAYTEST__!.snapshot;
    const result = read();
    expect(JSON.parse(JSON.stringify(result))).toEqual(result);
    expect(result.world!.route).toBeNull();
    expect(result.world!.arena).toMatchObject({
      playerHp: world.playerHp,
      outcome: null,
      boss: { state: 'telegraph', attack: 'thorns', hp: world.boss.hp },
    });
    const bossPosition = { ...world.boss.position };
    const zoneX = world.zones[0]!.x;
    result.world!.arena!.boss.position.x = 999;
    result.world!.arena!.boss.facing.x = 999;
    result.world!.arena!.zones[0]!.x = 999;
    expect(world.boss.position).toEqual(bossPosition);
    expect(world.boss.facing.x).not.toBe(999);
    expect(world.zones[0]!.x).toBe(zoneX);
    world.outcome = 'victory';
    world.finished = true;
    expect(read()).toMatchObject({ phase: 'finished', world: { arena: { outcome: 'victory' } } });
  });
});
