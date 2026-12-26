import type { PrototypeRoom } from '../logic/prototype3d/room';
import { ThornaRoom } from '../logic/prototype3d/thorna-room';

interface PlaytestState {
  phase: 'loading' | 'ready' | 'playing' | 'paused' | 'finished' | 'error';
  room: 'prototype-3d' | 'thorna-arena';
  gray: boolean;
  low: boolean;
  world: PrototypeRoom | undefined;
}

/** Copies simulation values only: no renderer, settings, or live object references. */
function snapshot({ phase, room, gray, low, world }: PlaytestState) {
  return {
    phase,
    room,
    gray,
    low,
    world: world
      ? {
          position: { ...world.position },
          velocity: { ...world.velocity },
          facing: { ...world.facing },
          grounded: world.grounded,
          clip: world.clip,
          elapsed: world.elapsed,
          falls: world.falls,
          shots: world.shots,
          finished: world.finished,
          bolts: world.bolts.map(({ id, position }) => ({ id, position: { ...position } })),
          route:
            world instanceof ThornaRoom
              ? null
              : {
                  objective: world.objective,
                  checkpoint: world.checkpoint,
                  relayPowered: world.relayPowered,
                  aimingAtRelay: world.aimingAtRelay,
                },
          arena:
            world instanceof ThornaRoom
              ? {
                  playerHp: world.playerHp,
                  playerMaxHp: world.playerMaxHp,
                  outcome: world.outcome ?? null,
                  boss: {
                    position: { ...world.boss.position },
                    facing: { ...world.boss.facing },
                    hp: world.boss.hp,
                    maxHp: world.boss.maxHp,
                    phase: world.boss.phase,
                    state: world.boss.state,
                    attack: world.boss.attack ?? null,
                    progress: world.boss.progress,
                  },
                  zones: world.zones.map((zone) => ({ ...zone })),
                  thorns: world.thorns.map(({ id, position }) => ({
                    id,
                    position: { ...position },
                  })),
                }
              : null,
        }
      : null,
  };
}

declare global {
  interface Window {
    __OHMYGAME_PLAYTEST__?: Readonly<{ snapshot: () => ReturnType<typeof snapshot> }>;
  }
}

/** OhMyGame's optional bridge is enabled only for its explicit playtest URL. */
export function installOhMyGamePlaytest(
  target: Pick<Window, '__OHMYGAME_PLAYTEST__'>,
  params: URLSearchParams,
  readState: () => PlaytestState,
): void {
  if (params.get('ohmygamePlaytest') !== '1' || target.__OHMYGAME_PLAYTEST__) return;
  target.__OHMYGAME_PLAYTEST__ = Object.freeze({ snapshot: () => snapshot(readState()) });
}
