import type { Position3 } from '../../core/prototype3d-config';
import type { ThornaArenaConfig, ThornaAttack } from '../../core/thorna-arena-config';
import { platformUnder, segmentHit, type Bounds3 } from './geometry';
import { PrototypeRoom, type Bolt3, type RoomInput } from './room';

export type ThornaPhase = 1 | 2 | 3;
export type ThornaState = 'idle' | 'telegraph' | 'active' | 'recover' | 'stunned' | 'dead';

export interface ThornaBoss {
  position: Position3;
  facing: { x: number; z: number };
  hp: number;
  maxHp: number;
  phase: ThornaPhase;
  state: ThornaState;
  attack: ThornaAttack | undefined;
  progress: number;
  flash: number;
}

interface CircleZone {
  kind: 'circle';
  x: number;
  z: number;
  radius: number;
}

interface LaneZone {
  kind: 'lane';
  x: number;
  z: number;
  endX: number;
  endZ: number;
  halfWidth: number;
}

export type ThornaZone = CircleZone | LaneZone;
export type ThornaOutcome = 'victory' | 'defeat';

const EPS = 1e-6;
const ATTACK_ORDER: Record<ThornaPhase, readonly ThornaAttack[]> = {
  1: ['thorns', 'lash'],
  2: ['roots', 'thorns', 'lash'],
  3: ['bloom', 'thorns', 'roots', 'lash'],
};

function bodyBounds(position: Position3, radius: number, height: number): Bounds3 {
  return {
    min: { x: position.x - radius, y: position.y, z: position.z - radius },
    max: { x: position.x + radius, y: position.y + height, z: position.z + radius },
  };
}

function overlaps(zone: ThornaZone, p: Position3, radius: number): boolean {
  if (zone.kind === 'circle') return Math.hypot(p.x - zone.x, p.z - zone.z) <= zone.radius + radius;

  const dx = zone.endX - zone.x;
  const dz = zone.endZ - zone.z;
  const lengthSquared = dx * dx + dz * dz;
  const projection =
    lengthSquared <= EPS ? 0 : ((p.x - zone.x) * dx + (p.z - zone.z) * dz) / lengthSquared;
  const t = Math.max(0, Math.min(1, projection));
  return Math.hypot(p.x - zone.x - t * dx, p.z - zone.z - t * dz) <= zone.halfWidth + radius;
}

/** Trận tập 3D dùng chung bước cố định, điều khiển, va chạm và Arc Cannon của Trạm phản lực. */
export class ThornaRoom extends PrototypeRoom {
  readonly boss: ThornaBoss;
  readonly playerMaxHp: number;
  playerHp: number;
  outcome: ThornaOutcome | undefined;
  // Tín hiệu của đúng bước vừa chạy, kể cả khi đòn hạ Kai ngay lúc kích hoạt.
  attackReleased: ThornaAttack | undefined;
  zones: readonly ThornaZone[] = [];
  private readonly projectiles: Bolt3[] = [];
  private readonly bossTarget: { point: Position3; bounds: Bounds3 };
  private readonly arenaMovementWalls: Bounds3[];
  private attackIndex = 0;
  private stateDuration = 0;
  private stateLeft = 0;
  private phaseShiftLeft = 0;
  private resultLeft = 0;
  private invulnerableLeft = 0;
  private hitByGroundAttack = false;
  private nextThornId = 1;

  constructor(readonly arena: ThornaArenaConfig) {
    super(arena.room);
    const { boss: spec, timing } = arena;
    const position = { ...spec.position };
    this.boss = {
      position,
      facing: { x: 0, z: 1 },
      hp: spec.maxHp,
      maxHp: spec.maxHp,
      phase: 1,
      state: 'idle',
      attack: undefined,
      progress: 0,
      flash: 0,
    };
    this.playerMaxHp = this.playerHp = spec.playerMaxHp;
    const bounds = bodyBounds(position, spec.radius, spec.height);
    this.bossTarget = { point: { ...position, y: position.y + spec.height * 0.5 }, bounds };
    this.arenaMovementWalls = [...this.walls, bounds];
    this.enterState('idle', timing.openingSec);
    this.faceKai();
  }

  get thorns(): readonly Readonly<Bolt3>[] {
    return this.projectiles;
  }

  get isPhaseShifting() {
    return this.phaseShiftLeft > EPS;
  }

  override get obstacles() {
    return this.walls;
  }

  protected override get movementObstacles(): readonly Bounds3[] {
    return this.boss.hp > 0 ? this.arenaMovementWalls : this.walls;
  }

  protected override get shotTarget() {
    return this.boss.hp > 0 ? this.bossTarget : undefined;
  }

  protected override checkRoute() {
    // Điều kiện kết thúc nằm ở trận đấu, không có đích hoặc cổng relay.
  }

  protected override onShotTargetHit() {
    if (this.isPhaseShifting) return;
    const boss = this.boss;
    const hp = Math.max(0, boss.hp - this.arena.boss.boltDamage);
    const threshold = boss.maxHp * (boss.phase === 1 ? 0.6 : 0.3);
    if (boss.phase < 3 && hp <= threshold) {
      // QB-31: mỗi ngưỡng được xử lý ở một pha, cả khi có nhiều đạn chạm cùng bước.
      boss.hp = threshold;
      boss.phase = boss.phase === 1 ? 2 : 3;
      boss.attack = undefined;
      this.attackIndex = 0;
      this.clearHazards();
      this.phaseShiftLeft = this.arena.timing.phaseShiftSec;
      boss.flash = this.phaseShiftLeft;
      this.enterState('recover', this.phaseShiftLeft);
      return;
    }
    boss.hp = hp;
    boss.flash = Math.max(boss.flash, 0.09);
    if (boss.hp === 0) this.endFight('victory');
  }

  override step(input: RoomInput) {
    this.attackReleased = undefined;
    if (this.finished) return;
    const dt = this.config.stepSec;
    if (this.outcome) {
      this.resultLeft = Math.max(0, this.resultLeft - dt);
      this.boss.flash = Math.max(0, this.boss.flash - dt);
      if (this.outcome === 'victory')
        this.boss.progress = 1 - this.resultLeft / this.arena.timing.resultSec;
      this.finished = this.resultLeft <= EPS;
      return;
    }

    this.phaseShiftLeft = Math.max(0, this.phaseShiftLeft - dt);
    this.boss.flash = Math.max(0, this.boss.flash - dt);
    this.invulnerableLeft = Math.max(0, this.invulnerableLeft - dt);
    super.step(input);
    // QB-30: đạn hạ boss được tính trước vùng nguy hiểm trong cùng bước.
    if (this.outcome) {
      this.bolts.length = 0;
      return;
    }

    if (this.boss.state === 'idle' || this.boss.state === 'recover') this.faceKai();
    this.advanceAttack(dt);
    this.updateThorns(dt);
    this.hitGroundAttack();
  }

  private enterState(state: ThornaState, seconds: number) {
    this.boss.state = state;
    this.boss.progress = 0;
    this.stateDuration = this.stateLeft = seconds;
  }

  private faceKai() {
    const { position, facing } = this.boss;
    const dx = this.position.x - position.x;
    const dz = this.position.z - position.z;
    const length = Math.hypot(dx, dz);
    if (length > EPS) {
      facing.x = dx / length;
      facing.z = dz / length;
    }
  }

  private advanceAttack(dt: number) {
    const boss = this.boss;
    const attack = boss.attack;
    this.stateLeft = Math.max(0, this.stateLeft - dt);
    boss.progress = 1 - this.stateLeft / this.stateDuration;
    if (this.stateLeft > EPS) return;

    if (boss.state === 'telegraph' && attack) {
      this.enterState('active', this.arena.attacks[attack].activeSec);
      this.attackReleased = attack;
      if (attack === 'thorns') this.fireThorns();
    } else if (boss.state === 'active') {
      this.clearHazards();
      if (attack === 'bloom') this.enterState('stunned', this.arena.attacks.bloom.stunSec);
      else this.enterState('recover', this.arena.timing.recoverySec);
    } else if (boss.state === 'stunned') {
      this.enterState('recover', this.arena.timing.recoverySec);
    } else {
      const order = ATTACK_ORDER[boss.phase];
      boss.attack = order[this.attackIndex % order.length]!;
      this.attackIndex += 1;
      this.hitByGroundAttack = false;
      this.zones = this.makeZones(boss.attack);
      this.enterState('telegraph', this.arena.attacks[boss.attack].warningSec);
    }
  }

  private makeZones(attack: ThornaAttack): ThornaZone[] {
    const { facing, position } = this.boss;
    if (attack === 'thorns') {
      const spec = this.arena.attacks.thorns;
      const arc = (spec.spreadDeg * Math.PI) / 180;
      return Array.from({ length: spec.count }, (_, i) => {
        const angle = Math.atan2(facing.x, facing.z) + arc * (i / (spec.count - 1) - 0.5);
        return this.lane(
          Math.sin(angle),
          Math.cos(angle),
          Math.min(spec.range, spec.speed * spec.activeSec),
          spec.halfWidth,
          this.config.muzzleHeight,
        );
      });
    }
    if (attack === 'lash') {
      const { range, halfWidth, height } = this.arena.attacks.lash;
      return [this.lane(facing.x, facing.z, range, halfWidth, height * 0.5)];
    }

    const target = { x: this.position.x, z: this.position.z };
    const roots = this.arena.attacks[attack];
    const rowOffsets = attack === 'roots' ? [0] : [-1, 0, 1];
    const columnOffsets = attack === 'roots' ? [-1, 0, 1] : [-1, 0, 1, 2];
    const zones: CircleZone[] = [];
    for (const row of rowOffsets) {
      for (const column of columnOffsets) {
        const x = target.x + roots.spacing * (row * facing.x + column * facing.z);
        const z = target.z + roots.spacing * (row * facing.z - column * facing.x);
        if (platformUnder({ x, y: position.y, z }, this.config.platforms)?.y === position.y)
          zones.push({ kind: 'circle', x, z, radius: roots.radius });
      }
    }
    return zones;
  }

  private lane(dx: number, dz: number, range: number, halfWidth: number, height: number): LaneZone {
    const origin = this.boss.position;
    const start = this.arena.boss.radius;
    const y = origin.y + height;
    const from = { x: origin.x + dx * start, y, z: origin.z + dz * start };
    const to = { x: from.x + dx * range, y, z: from.z + dz * range };
    let end = 1;
    for (const wall of this.walls) end = Math.min(end, segmentHit(from, to, wall) ?? 1);
    return {
      kind: 'lane',
      x: from.x,
      z: from.z,
      endX: from.x + dx * range * end,
      endZ: from.z + dz * range * end,
      halfWidth,
    };
  }

  private fireThorns() {
    const spec = this.arena.attacks.thorns;
    const y = this.boss.position.y + this.config.muzzleHeight;
    for (const zone of this.zones) {
      if (zone.kind !== 'lane') continue;
      const x = zone.endX - zone.x;
      const z = zone.endZ - zone.z;
      const range = Math.hypot(x, z);
      if (range <= EPS) continue;
      this.projectiles.push({
        id: this.nextThornId++,
        position: { x: zone.x, y, z: zone.z },
        velocity: { x: (x / range) * spec.speed, y: 0, z: (z / range) * spec.speed },
        remaining: range / spec.speed,
      });
    }
    this.zones = [];
  }

  private updateThorns(dt: number) {
    if (this.projectiles.length === 0) return;
    const spec = this.arena.attacks.thorns;
    const margin = spec.halfWidth;
    const p = this.position;
    const player = bodyBounds(
      { ...p, y: p.y - margin },
      this.config.radius + margin,
      this.config.height + 2 * margin,
    );
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const thorn = this.projectiles[i]!;
      const from = thorn.position;
      const time = Math.min(thorn.remaining, dt);
      const to = {
        x: from.x + thorn.velocity.x * time,
        y: from.y,
        z: from.z + thorn.velocity.z * time,
      };
      if (this.respawnLeft <= 0 && segmentHit(from, to, player) !== undefined) {
        this.projectiles.splice(i, 1);
        this.hurt(spec.damage);
        if (this.outcome) return;
      } else {
        thorn.remaining -= time;
        if (thorn.remaining <= EPS) this.projectiles.splice(i, 1);
        else thorn.position = to;
      }
    }
  }

  private hitGroundAttack() {
    const { boss, position } = this;
    const attack = boss.attack;
    if (boss.state !== 'active' || !attack || attack === 'thorns' || this.hitByGroundAttack) return;
    const spec = this.arena.attacks[attack];
    if (
      position.y >= boss.position.y + spec.height ||
      position.y + this.config.height <= boss.position.y ||
      !this.zones.some((zone) => overlaps(zone, position, this.config.radius))
    )
      return;
    if (attack === 'roots' || attack === 'bloom') {
      // Các vòng báo nằm trên sàn đấu. Bục ở cao hơn chắn hiệu lực của đòn từ sàn.
      const support = platformUnder(position, this.config.platforms, this.config.radius * 0.5);
      if (support && support.y > boss.position.y + EPS) return;
    }
    this.hitByGroundAttack = this.hurt(spec.damage);
  }

  private hurt(damage: number) {
    if (this.invulnerableLeft > EPS || this.respawnLeft > 0) return false;
    this.playerHp = Math.max(0, this.playerHp - damage);
    this.invulnerableLeft = this.arena.timing.invulnerabilitySec;
    if (this.playerHp === 0) this.endFight('defeat');
    return true;
  }

  private clearHazards() {
    this.zones = [];
    this.projectiles.length = 0;
  }

  private endFight(outcome: ThornaOutcome) {
    this.outcome = outcome;
    this.resultLeft = this.arena.timing.resultSec;
    this.boss.attack = undefined;
    this.clearHazards();
    this.enterState(outcome === 'victory' ? 'dead' : 'idle', this.resultLeft);
  }
}
