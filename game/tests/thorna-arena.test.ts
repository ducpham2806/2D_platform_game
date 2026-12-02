import { describe, expect, it } from 'vitest';
import { parsePrototype3d } from '@/core/prototype3d-config';
import { parseThornaArena, type ThornaAttack } from '@/core/thorna-arena-config';
import { STILL_3D, type RoomInput } from '@/logic/prototype3d/room';
import { ThornaRoom } from '@/logic/prototype3d/thorna-room';
import roomData from '../../03-Data/prototype3d.json';
import arenaData from '../../03-Data/thorna-arena.json';

const base = parsePrototype3d(roomData);
const arena = parseThornaArena(arenaData, base);

function waitFor(room: ThornaRoom, test: () => boolean, seconds = 6) {
  const count = Math.ceil(seconds / room.config.stepSec);
  for (let i = 0; i < count; i += 1) {
    if (test()) return;
    room.step(STILL_3D);
  }
  expect(test()).toBe(true);
}

function warn(room: ThornaRoom, attack: ThornaAttack) {
  waitFor(room, () => room.boss.state === 'telegraph' && room.boss.attack === attack);
}

function stepFor(room: ThornaRoom, seconds: number, input: RoomInput = STILL_3D) {
  const count = Math.ceil(seconds / room.config.stepSec);
  for (let i = 0; i < count; i += 1) room.step(input);
}

/** Đặt đầu đoạn rà va chạm ngay trước thân boss để kiểm đúng thứ tự trong một bước. */
function stageHit(room: ThornaRoom, id = -1) {
  const { position } = room.boss;
  room.bolts.push({
    id,
    position: { x: position.x, y: position.y + 1, z: position.z + room.arena.boss.radius + 0.1 },
    velocity: { x: 0, y: 0, z: -room.config.shotSpeed },
    remaining: 1,
  });
}

function goToBloom(room: ThornaRoom) {
  stageHit(room);
  room.step(STILL_3D);
  warn(room, 'roots');
  stageHit(room);
  room.step(STILL_3D);
  warn(room, 'bloom');
}

describe('Đấu trường Thorna 3D', () => {
  it('dùng cấu hình Trạm phản lực cho điều khiển và kiểm bố trí, báo đòn, khe né', () => {
    expect(arena.room.runSpeed).toBe(base.runSpeed);
    expect(arena.room.camera.yawDeg).toBe(arenaData.camera.yawDeg);
    expect(() =>
      parseThornaArena(
        { ...arenaData, boss: { ...arenaData.boss, position: { x: 50, y: 0, z: 50 } } },
        base,
      ),
    ).toThrow(/chân boss/);
    expect(() =>
      parseThornaArena(
        {
          ...arenaData,
          attacks: {
            ...arenaData.attacks,
            lash: { ...arenaData.attacks.lash, warningSec: 0.48 },
          },
        },
        base,
      ),
    ).toThrow(/warningSec/);
    expect(() =>
      parseThornaArena(
        {
          ...arenaData,
          attacks: {
            ...arenaData.attacks,
            bloom: { ...arenaData.attacks.bloom, spacing: 1.1 },
          },
        },
        base,
      ),
    ).toThrow(/khe né/);
  });

  it('đọc tốc độ và thời gian khởi động quạt, giữ tùy chọn bỏ hoạt ảnh cho dữ liệu cũ', () => {
    expect(arena.climateAnimation).toEqual(arenaData.climateAnimation);
    expect(
      parseThornaArena({ ...arenaData, climateAnimation: undefined }, base).climateAnimation,
    ).toBeUndefined();
    for (const key of ['fanRevolutionsPerSec', 'fanStartupSec']) {
      expect(() =>
        parseThornaArena(
          { ...arenaData, climateAnimation: { ...arenaData.climateAnimation, [key]: 0 } },
          base,
        ),
      ).toThrow(key);
    }
  });

  it('giới hạn góc ô thông gió và đọc cấu hình khí hậu chỉ có quạt', () => {
    const { fanRevolutionsPerSec, fanStartupSec, roofVent } = arenaData.climateAnimation;
    const fans = { fanRevolutionsPerSec, fanStartupSec };
    expect(
      parseThornaArena({ ...arenaData, climateAnimation: fans }, base).climateAnimation,
    ).toEqual(fans);
    for (const patch of [{ openDeg: 61 }, { openSec: 0 }]) {
      expect(() =>
        parseThornaArena(
          { ...arenaData, climateAnimation: { ...fans, roofVent: { ...roofVent, ...patch } } },
          base,
        ),
      ).toThrow(/roofVent/);
    }
  });

  it('cấu hình cả bốn âm báo và chừa khoảng lặng trước khi ra đòn', () => {
    for (const { warningAudio, warningSec } of Object.values(arena.attacks)) {
      expect(warningAudio?.gain).toBeGreaterThan(0);
      expect(warningAudio?.durationSec).toBeLessThanOrEqual(warningSec * 0.75);
    }
    const thorns = arenaData.attacks.thorns;
    expect(() =>
      parseThornaArena(
        {
          ...arenaData,
          attacks: {
            ...arenaData.attacks,
            thorns: { ...thorns, warningAudio: { ...thorns.warningAudio, durationSec: 0.65 } },
          },
        },
        base,
      ),
    ).toThrow(/warningAudio.durationSec/);
  });

  it('giới hạn độ dài âm bắn và trúng sau khi hạ cao độ', () => {
    expect(arena.combatAudio?.shot.pitchCents).toHaveLength(4);
    expect(arena.combatAudio?.hit.pitchCents).toHaveLength(3);
    const { combatAudio } = arenaData;
    expect(() =>
      parseThornaArena(
        {
          ...arenaData,
          combatAudio: { ...combatAudio, shot: { ...combatAudio.shot, durationSec: 0.1 } },
        },
        base,
      ),
    ).toThrow(/combatAudio.shot.durationSec/);
    expect(
      parseThornaArena({ ...arenaData, combatAudio: undefined }, base).combatAudio,
    ).toBeUndefined();
  });

  it('cấu hình âm ra đòn cho cả bốn đòn với thời lượng trong pha hoạt động', () => {
    for (const { releaseAudio, activeSec } of Object.values(arena.attacks)) {
      expect(releaseAudio?.gain).toBeGreaterThan(0);
      expect(releaseAudio?.durationSec).toBeLessThanOrEqual(activeSec);
    }
    const { lash } = arenaData.attacks;
    expect(() =>
      parseThornaArena(
        {
          ...arenaData,
          attacks: {
            ...arenaData.attacks,
            lash: {
              ...lash,
              releaseAudio: { ...lash.releaseAudio, durationSec: lash.activeSec + 1 },
            },
          },
        },
        base,
      ),
    ).toThrow(/releaseAudio.durationSec/);
  });

  it('âm đổi pha, choáng và kết quả kết thúc trong cửa sổ tương ứng', () => {
    const durations = {
      phase: arena.timing.phaseShiftSec,
      stunned: arena.attacks.bloom.stunSec,
      victory: arena.timing.resultSec,
      defeat: arena.timing.resultSec,
    };
    const { statusAudio } = arenaData;
    for (const kind of ['phase', 'stunned', 'victory', 'defeat'] as const) {
      expect(arena.statusAudio?.[kind].gain).toBeGreaterThan(0);
      expect(arena.statusAudio?.[kind].durationSec).toBeLessThanOrEqual(durations[kind]);
      expect(() =>
        parseThornaArena(
          {
            ...arenaData,
            statusAudio: {
              ...statusAudio,
              [kind]: { ...statusAudio[kind], durationSec: durations[kind] + 0.1 },
            },
          },
          base,
        ),
      ).toThrow(new RegExp(`statusAudio\\.${kind}\\.durationSec`));
    }
    expect(
      parseThornaArena({ ...arenaData, statusAudio: undefined }, base).statusAudio,
    ).toBeUndefined();
  });

  it('báo Gai Quạt ≥ 0,5 giây, khóa đường tia theo hai chiều và tạo đạn 3D', () => {
    const room = new ThornaRoom(arena);
    warn(room, 'thorns');
    const start = room.elapsed;
    const facing = { ...room.boss.facing };
    const zones = room.zones;
    expect(room.attackReleased).toBeUndefined();
    expect(zones).toHaveLength(arena.attacks.thorns.count);
    expect(zones.every((zone) => zone.kind === 'lane')).toBe(true);
    stepFor(room, 0.3, { ...STILL_3D, x: 1 });
    expect(room.boss.facing).toEqual(facing);
    expect(room.zones).toBe(zones);
    expect(room.playerHp).toBe(room.playerMaxHp);
    expect(room.thorns).toHaveLength(0);
    waitFor(room, () => room.boss.state === 'active');
    expect(room.attackReleased).toBe('thorns');
    expect(room.elapsed - start).toBeGreaterThanOrEqual(0.5);
    expect(room.thorns).toHaveLength(arena.attacks.thorns.count);
    const initial = { ...room.thorns[0]!.position };
    const lane = zones[0]!;
    if (lane.kind !== 'lane') throw new Error('Gai Quạt cần đường bắn');
    expect(initial.y).toBeCloseTo(room.boss.position.y + room.config.muzzleHeight);
    expect(initial.x - lane.x).toBeCloseTo(
      (lane.endX - lane.x) * ((initial.z - lane.z) / (lane.endZ - lane.z)),
      4,
    );
    room.step(STILL_3D);
    expect(room.attackReleased).toBeUndefined();
    expect(room.thorns[0]!.position.z).not.toBe(initial.z);
  });

  it('gai chạm Kai đứng yên và cho Kai nhảy qua cùng đường đạn', () => {
    const standing = new ThornaRoom(arena);
    warn(standing, 'thorns');
    waitFor(standing, () => standing.playerHp < standing.playerMaxHp);
    expect(standing.playerHp).toBe(standing.playerMaxHp - arena.attacks.thorns.damage);

    const jumping = new ThornaRoom(arena);
    warn(jumping, 'thorns');
    waitFor(jumping, () => jumping.boss.state === 'active');
    stepFor(jumping, 0.38);
    jumping.step({ ...STILL_3D, jump: true });
    waitFor(jumping, () => jumping.boss.state === 'recover');
    expect(jumping.playerHp).toBe(jumping.playerMaxHp);
  });

  it('Dây Quất khóa vùng sát sàn và chỉ tính sát thương một lần cho một đòn', () => {
    const room = new ThornaRoom(arena);
    room.position.z -= 2;
    warn(room, 'lash');
    const health = room.playerHp;
    const zones = room.zones;
    expect(zones).toHaveLength(1);
    expect(zones[0]).toMatchObject({ kind: 'lane', halfWidth: arena.attacks.lash.halfWidth });
    waitFor(room, () => room.boss.state === 'active');
    expect(room.zones).toBe(zones);
    expect(room.playerHp).toBe(health - arena.attacks.lash.damage);
    stepFor(room, arena.attacks.lash.activeSec);
    expect(room.playerHp).toBe(health - arena.attacks.lash.damage);
    expect(room.zones).toHaveLength(0);
  });

  it.each(['roots', 'bloom'] as const)(
    '%s gây sát thương ở sàn đấu nhưng chừa an toàn đến mép bục cao',
    (attack) => {
      const spec = { ...arena, boss: { ...arena.boss, boltDamage: arena.boss.maxHp } };
      const ledge = spec.room.platforms.find((p) => p.kind === 'platform')!;
      const edgeX = ledge.x + ledge.width / 2 + spec.room.radius * 0.25;
      for (const y of [ledge.y, arena.boss.position.y]) {
        const room = new ThornaRoom(spec);
        Object.assign(room.position, { x: edgeX, y, z: ledge.z });
        if (attack === 'bloom') goToBloom(room);
        else {
          stageHit(room);
          room.step(STILL_3D);
          warn(room, 'roots');
        }
        expect(room.zones).toContainEqual({
          kind: 'circle',
          x: edgeX,
          z: ledge.z,
          radius: arena.attacks[attack].radius,
        });
        waitFor(room, () => room.boss.state === 'active');
        expect(room.grounded).toBe(true);
        expect(room.position.y).toBe(y);
        expect(room.playerHp).toBe(
          room.playerMaxHp - (y === ledge.y ? 0 : arena.attacks[attack].damage),
        );
      }
    },
  );

  it('Arc Cannon có thể thắng qua ba pha và giữ lại tư thế chết tới lúc chơi lại', () => {
    const room = new ThornaRoom(arena);
    stepFor(room, 30, { ...STILL_3D, shoot: true });
    expect(room.finished).toBe(true);
    expect(room.outcome).toBe('victory');
    expect(room.boss).toMatchObject({ state: 'dead', hp: 0, phase: 3, progress: 1 });
    expect(room.playerHp).toBeGreaterThan(0);
    expect(room.zones).toHaveLength(0);
    expect(room.thorns).toHaveLength(0);
    const restarted = new ThornaRoom(room.arena);
    expect(restarted.boss).toMatchObject({ state: 'idle', phase: 1, hp: arena.boss.maxHp });
    expect(restarted.playerHp).toBe(arena.boss.playerMaxHp);
    expect(restarted.position).toEqual(arena.room.spawn);
  });

  it('đạn Kai dừng ở tường trước khi chạm thân boss', () => {
    const setup = parseThornaArena(
      {
        ...arenaData,
        walls: [...arenaData.walls, { x: 0, y: 0, z: 0, width: 4, depth: 0.2, height: 3 }],
      },
      base,
    );
    const room = new ThornaRoom(setup);
    stepFor(room, 1.1, { ...STILL_3D, shoot: true });
    expect(room.shots).toBeGreaterThan(0);
    expect(room.boss.hp).toBe(room.boss.maxHp);
  });

  it('QB-31 kẹp từng ngưỡng, xóa đòn đang chạy và không cho hai đạn vượt pha cùng bước', () => {
    const room = new ThornaRoom({
      ...arena,
      boss: { ...arena.boss, boltDamage: arena.boss.maxHp },
    });
    warn(room, 'thorns');
    waitFor(room, () => room.thorns.length > 0);
    stageHit(room);
    stageHit(room, -2);
    room.step(STILL_3D);
    expect(room.boss.hp).toBeCloseTo(room.boss.maxHp * 0.6);
    expect(room.boss.phase).toBe(2);
    expect(room.zones).toHaveLength(0);
    expect(room.thorns).toHaveLength(0);
    expect(room.bolts).toHaveLength(0);
    expect(room.boss.flash).toBeGreaterThan(0);
    warn(room, 'roots');
    expect(room.zones).toHaveLength(3);
    expect(room.zones.every((zone) => zone.kind === 'circle')).toBe(true);
    stageHit(room);
    room.step(STILL_3D);
    expect(room.boss.hp).toBeCloseTo(room.boss.maxHp * 0.3);
    expect(room.boss.phase).toBe(3);
    warn(room, 'bloom');
    expect(room.zones).toHaveLength(12);
  });

  it('QB-31 hủy tín hiệu ra đòn nếu đạn Kai đổi pha đúng bước hết báo', () => {
    const room = new ThornaRoom({
      ...arena,
      boss: { ...arena.boss, boltDamage: arena.boss.maxHp },
    });
    warn(room, 'thorns');
    const steps = Math.ceil(arena.attacks.thorns.warningSec / room.config.stepSec) - 1;
    for (let i = 0; i < steps; i += 1) room.step(STILL_3D);
    expect(room.boss.state).toBe('telegraph');
    stageHit(room);
    room.step(STILL_3D);
    expect(room.boss.phase).toBe(2);
    expect(room.attackReleased).toBeUndefined();
  });

  it('QB-14 Hoa Nở choáng theo thời lượng cấu hình dù Kai tiếp tục bắn', () => {
    const forcedPhase = { ...arena, boss: { ...arena.boss, boltDamage: arena.boss.maxHp } };
    const room = new ThornaRoom(forcedPhase);
    goToBloom(room);
    waitFor(room, () => room.boss.state === 'stunned');
    const start = room.elapsed;
    const hp = room.boss.hp;
    // Lúc này chỉ thử đạn thường, tránh hạ boss trước khi hết cửa sổ choáng.
    room.arena.boss.boltDamage = 1;
    stageHit(room);
    room.step(STILL_3D);
    expect(room.boss.state).toBe('stunned');
    expect(room.boss.hp).toBe(hp - 1);
    waitFor(room, () => room.boss.state !== 'stunned');
    expect(room.elapsed - start).toBeCloseTo(arena.attacks.bloom.stunSec, 4);
  });

  it('QB-30 tính thắng khi đạn Kai hạ boss đúng bước Hoa Nở sẽ gây sát thương', () => {
    const room = new ThornaRoom({
      ...arena,
      boss: { ...arena.boss, boltDamage: arena.boss.maxHp },
    });
    goToBloom(room);
    const steps = Math.ceil(arena.attacks.bloom.warningSec / room.config.stepSec) - 1;
    for (let i = 0; i < steps; i += 1) room.step(STILL_3D);
    expect(room.boss.state).toBe('telegraph');
    room.playerHp = 1;
    stageHit(room);
    room.step(STILL_3D);
    expect(room.outcome).toBe('victory');
    expect(room.playerHp).toBe(1);
    expect(room.boss.state).toBe('dead');
    expect(room.attackReleased).toBeUndefined();
    expect(room.zones).toHaveLength(0);
  });

  it('giữ tín hiệu ra đòn đúng một bước khi Dây Quất hạ Kai ngay lúc kích hoạt', () => {
    const room = new ThornaRoom(arena);
    room.position.z -= 2;
    warn(room, 'lash');
    room.playerHp = 1;
    waitFor(room, () => room.outcome === 'defeat');
    expect(room.boss.attack).toBeUndefined();
    expect(room.attackReleased).toBe('lash');
    room.step(STILL_3D);
    expect(room.attackReleased).toBeUndefined();
  });

  it('chốt thua và dọn nguy hiểm khi Kai hết máu', () => {
    const room = new ThornaRoom(arena);
    room.playerHp = 1;
    waitFor(room, () => room.finished);
    expect(room.outcome).toBe('defeat');
    expect(room.playerHp).toBe(0);
    expect(room.zones).toHaveLength(0);
    expect(room.thorns).toHaveLength(0);
  });
});
