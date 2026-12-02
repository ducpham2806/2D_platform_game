import { parseGain, parseTone, type VerdantTone } from './audio-config';
import { ConfigError, arr, num, obj, positiveNum } from './json-check';
import { parsePrototype3d, type Position3, type Prototype3dConfig } from './prototype3d-config';

export type ThornaAttack = 'thorns' | 'lash' | 'roots' | 'bloom';

export const VERDANT_MODULES = [
  'CanopyTree',
  'ClimbingVine',
  'GreenhouseBay',
  'SeedlingBed',
  'IrrigationPipe',
  'WaterValve',
  'WaterPump',
  'WaterTank',
  'DrainChannel',
  'ServiceGate',
  'ServiceCabinet',
  'ServiceLamp',
  'PottingBench',
  'NurseryRack',
  'NurseryCart',
  'ServiceSlab',
  'ServiceGuardrail',
  'SupplyCase',
  'FernCluster',
  'BroadleafCluster',
  'GroundcoverPatch',
  'RoofSpan',
  'RoofGlazing',
  'RoofVent',
  'CableTray',
  'JunctionCabinet',
  'ServiceSupport',
  'WallGlazing',
  'WallKickplate',
  'WallBrace',
  'GrowRail',
  'GrowLamp',
  'HangingPlanter',
  'SeedlingTrough',
  'IvoryRosette',
  'VerdantSpire',
  'CrossingDeck',
  'CrossingStep',
  'CrossingRail',
  'CirculationFan',
  'ClimateSensor',
  'InspectionDesk',
  'InspectionScope',
  'SpecimenTray',
  'TrellisPlanter',
  'TrellisScreen',
  'TrellisVine',
  'WashStation',
  'HoseReel',
  'WashTray',
  'ServiceCanopy',
  'ServiceMarker',
] as const;
export type VerdantModule = (typeof VERDANT_MODULES)[number];

export interface VerdantPlacement extends Position3 {
  module: VerdantModule;
  yawDeg: number;
  scale: number;
}

export interface VerdantServiceAnimation {
  travelMeters: number;
  closeSec: number;
}

export interface VerdantClimateAnimation {
  fanRevolutionsPerSec: number;
  fanStartupSec: number;
  roofVent?: { openDeg: number; openSec: number };
}

export interface VerdantWaterAnimation {
  flowMetersPerSec: number;
  pumpRevolutionsPerSec: number;
  valveCycleSec: number;
  valveTravelDeg: number;
  drainage: VerdantDrainageConfig | undefined;
  returnFlow: VerdantReturnConfig | undefined;
  spray: VerdantSprayConfig | undefined;
  audio: VerdantAudioConfig | undefined;
}

export interface VerdantDrainageConfig {
  dropHeight: number;
  pulseIntervalSec: number;
  rippleRadius: number;
  outlets: readonly { from: Position3; to: Position3 }[];
}

export interface VerdantReturnConfig extends VerdantDrainageConfig {
  routes: readonly (readonly Position3[])[];
  tank: VerdantTankConfig | undefined;
}

export interface VerdantTankConfig {
  levelAmplitude: number;
  levelCycleSec: number;
  foamRadius: number;
  pourGain: number;
}

export interface VerdantSprayConfig {
  flightSec: number;
  arcHeight: number;
  jets: readonly { from: Position3; to: Position3 }[];
}

export interface VerdantAudioConfig {
  waterGain: number;
  pumpGain: number;
  referenceDistance: number;
}

interface ThornaCombatTone extends VerdantTone {
  pitchCents: readonly number[];
}

export interface ThornaCombatAudio {
  shot: ThornaCombatTone;
  hit: ThornaCombatTone;
  gainDuringWarning: number;
}

export type ThornaStatus = 'phase' | 'stunned' | 'victory' | 'defeat';

interface AttackTiming {
  warningSec: number;
  activeSec: number;
  damage: number;
  warningAudio: VerdantTone | undefined;
  releaseAudio: VerdantTone | undefined;
}

export interface ThornaArenaConfig {
  room: Prototype3dConfig;
  scenery: readonly VerdantPlacement[];
  serviceAnimation: VerdantServiceAnimation | undefined;
  climateAnimation: VerdantClimateAnimation | undefined;
  waterAnimation: VerdantWaterAnimation | undefined;
  combatAudio: ThornaCombatAudio | undefined;
  statusAudio: Record<ThornaStatus, VerdantTone> | undefined;
  boss: {
    position: Position3;
    radius: number;
    height: number;
    maxHp: number;
    playerMaxHp: number;
    boltDamage: number;
  };
  timing: {
    openingSec: number;
    recoverySec: number;
    invulnerabilitySec: number;
    phaseShiftSec: number;
    resultSec: number;
  };
  attacks: {
    thorns: AttackTiming & {
      speed: number;
      range: number;
      halfWidth: number;
      spreadDeg: number;
      count: number;
    };
    lash: AttackTiming & { range: number; halfWidth: number; height: number };
    roots: AttackTiming & { radius: number; spacing: number; height: number };
    bloom: AttackTiming & { radius: number; spacing: number; height: number; stunSec: number };
  };
}

function parseCombatAudio(raw: unknown, path: string): ThornaCombatAudio {
  const config = obj(raw, path);
  function effect(kind: 'shot' | 'hit'): ThornaCombatTone {
    const label = `${path}.${kind}`;
    const spec = obj(config[kind], label);
    const pitchCents = arr(spec.pitchCents, `${label}.pitchCents`).map((value, i) =>
      num(value, `${label}.pitchCents[${i}]`),
    );
    if (pitchCents.length === 0 || pitchCents.some((cents) => Math.abs(cents) > 50)) {
      throw new ConfigError(`${label}.pitchCents: cần các biến thể lệch tối đa 50 cent`);
    }
    // Tốc độ phát thấp nhất kéo dài âm. Tính giới hạn trước khi đổi cao độ.
    const slowestRate = 2 ** (pitchCents.reduce((min, cents) => Math.min(min, cents)) / 1200);
    return { ...parseTone(spec, label, 0.1 * slowestRate), pitchCents };
  }
  return {
    shot: effect('shot'),
    hit: effect('hit'),
    gainDuringWarning: parseGain(config.gainDuringWarning, `${path}.gainDuringWarning`),
  };
}

export function parseThornaArena(raw: unknown, base: Prototype3dConfig): ThornaArenaConfig {
  const path = 'thornaArena';
  const o = obj(raw, path);
  const author = obj(o.boss, `${path}.boss`);
  const timings = obj(o.timing, `${path}.timing`);
  const attacks = obj(o.attacks, `${path}.attacks`);
  const combatAudio =
    o.combatAudio === undefined
      ? undefined
      : parseCombatAudio(o.combatAudio, `${path}.combatAudio`);
  const bossNumber = (key: string) => positiveNum(author[key], `${path}.boss.${key}`);
  const timing = (key: string) => positiveNum(timings[key], `${path}.timing.${key}`);
  const pointOf = (value: unknown, label: string) => {
    const at = obj(value, label);
    return {
      x: num(at.x, `${label}.x`),
      y: num(at.y, `${label}.y`),
      z: num(at.z, `${label}.z`),
    };
  };
  const position = pointOf(author.position, `${path}.boss.position`);
  const scenery = (o.scenery === undefined ? [] : arr(o.scenery, `${path}.scenery`)).map(
    (value, i): VerdantPlacement => {
      const label = `${path}.scenery[${i}]`;
      const placement = obj(value, label);
      const module = VERDANT_MODULES.find((name) => name === placement.module);
      if (!module) throw new ConfigError(`${label}.module: mô-đun Verdant không hợp lệ`);
      return {
        ...pointOf(placement, label),
        module,
        yawDeg: num(placement.yawDeg, `${label}.yawDeg`),
        scale: positiveNum(placement.scale, `${label}.scale`),
      };
    },
  );
  const servicePath = `${path}.serviceAnimation`;
  const service =
    o.serviceAnimation === undefined ? undefined : obj(o.serviceAnimation, servicePath);
  const serviceAnimation = service && {
    travelMeters: positiveNum(service.travelMeters, `${servicePath}.travelMeters`),
    closeSec: positiveNum(service.closeSec, `${servicePath}.closeSec`),
  };
  const climatePath = `${path}.climateAnimation`;
  const climate =
    o.climateAnimation === undefined ? undefined : obj(o.climateAnimation, climatePath);
  const ventPath = `${climatePath}.roofVent`;
  const vent = climate?.roofVent === undefined ? undefined : obj(climate.roofVent, ventPath);
  const roofVent = vent && {
    openDeg: positiveNum(vent.openDeg, `${ventPath}.openDeg`),
    openSec: positiveNum(vent.openSec, `${ventPath}.openSec`),
  };
  if (roofVent && roofVent.openDeg > 60) throw new ConfigError(`${ventPath}.openDeg: tối đa 60°`);
  const climateAnimation = climate && {
    fanRevolutionsPerSec: positiveNum(
      climate.fanRevolutionsPerSec,
      `${climatePath}.fanRevolutionsPerSec`,
    ),
    fanStartupSec: positiveNum(climate.fanStartupSec, `${climatePath}.fanStartupSec`),
    ...(roofVent && { roofVent }),
  };
  const waterPath = `${path}.waterAnimation`;
  const water = o.waterAnimation === undefined ? undefined : obj(o.waterAnimation, waterPath);
  const drainageOf = (spec: Record<string, unknown>, label: string): VerdantDrainageConfig => {
    const dropHeight = positiveNum(spec.dropHeight, `${label}.dropHeight`);
    return {
      dropHeight,
      pulseIntervalSec: positiveNum(spec.pulseIntervalSec, `${label}.pulseIntervalSec`),
      rippleRadius: positiveNum(spec.rippleRadius, `${label}.rippleRadius`),
      outlets: arr(spec.outlets, `${label}.outlets`).map((value, i) => {
        const path = `${label}.outlets[${i}]`;
        const outlet = obj(value, path);
        const from = pointOf(outlet.from, `${path}.from`);
        const to = pointOf(outlet.to, `${path}.to`);
        const tipY = to.y + dropHeight;
        if (from.y < tipY || (from.y === tipY && from.x === to.x && from.z === to.z)) {
          throw new ConfigError(`${path}: đầu xả phải nối đến phía trên mặt nước`);
        }
        return { from, to };
      }),
    };
  };
  const drainagePath = `${waterPath}.drainage`;
  const drainage =
    water?.drainage === undefined
      ? undefined
      : drainageOf(obj(water.drainage, drainagePath), drainagePath);
  const returnPath = `${waterPath}.returnFlow`;
  const returnSpec =
    water?.returnFlow === undefined ? undefined : obj(water.returnFlow, returnPath);
  const tankPath = `${returnPath}.tank`;
  const tankSpec = returnSpec?.tank === undefined ? undefined : obj(returnSpec.tank, tankPath);
  const tank = tankSpec && {
    levelAmplitude: num(tankSpec.levelAmplitude, `${tankPath}.levelAmplitude`, { min: 0 }),
    levelCycleSec: positiveNum(tankSpec.levelCycleSec, `${tankPath}.levelCycleSec`),
    foamRadius: positiveNum(tankSpec.foamRadius, `${tankPath}.foamRadius`),
    pourGain: parseGain(tankSpec.pourGain, `${tankPath}.pourGain`),
  };
  const returnFlow = returnSpec && {
    ...drainageOf(returnSpec, returnPath),
    tank,
    routes: arr(returnSpec.routes, `${returnPath}.routes`).map((value, i) => {
      const label = `${returnPath}.routes[${i}]`;
      const route = arr(value, label).map((point, j) => pointOf(point, `${label}[${j}]`));
      if (route.length < 2) throw new ConfigError(`${label}: cần ít nhất hai điểm`);
      for (let j = 1; j < route.length; j++) {
        const a = route[j - 1]!;
        const b = route[j]!;
        if (a.x === b.x && a.y === b.y && a.z === b.z)
          throw new ConfigError(`${label}[${j}]: hai đầu đoạn ống trùng nhau`);
      }
      return route;
    }),
  };
  if (returnFlow?.tank && returnFlow.tank.levelAmplitude >= returnFlow.dropHeight) {
    throw new ConfigError(`${tankPath}.levelAmplitude: phải thấp hơn độ cao đầu xả`);
  }
  const sprayPath = `${waterPath}.spray`;
  const spray = water?.spray === undefined ? undefined : obj(water.spray, sprayPath);
  const audioPath = `${waterPath}.audio`;
  const audio = water?.audio === undefined ? undefined : obj(water.audio, audioPath);
  const waterAnimation = water && {
    flowMetersPerSec: positiveNum(water.flowMetersPerSec, `${waterPath}.flowMetersPerSec`),
    pumpRevolutionsPerSec: positiveNum(
      water.pumpRevolutionsPerSec,
      `${waterPath}.pumpRevolutionsPerSec`,
    ),
    valveCycleSec: positiveNum(water.valveCycleSec, `${waterPath}.valveCycleSec`),
    valveTravelDeg: positiveNum(water.valveTravelDeg, `${waterPath}.valveTravelDeg`),
    drainage,
    returnFlow,
    spray: spray && {
      flightSec: positiveNum(spray.flightSec, `${sprayPath}.flightSec`),
      arcHeight: num(spray.arcHeight, `${sprayPath}.arcHeight`, { min: 0 }),
      jets: arr(spray.jets, `${sprayPath}.jets`).map((value, i) => {
        const label = `${sprayPath}.jets[${i}]`;
        const jet = obj(value, label);
        return { from: pointOf(jet.from, `${label}.from`), to: pointOf(jet.to, `${label}.to`) };
      }),
    },
    audio: audio && {
      waterGain: parseGain(audio.waterGain, `${audioPath}.waterGain`),
      pumpGain: parseGain(audio.pumpGain, `${audioPath}.pumpGain`),
      referenceDistance: positiveNum(audio.referenceDistance, `${audioPath}.referenceDistance`),
    },
  };
  const radius = bossNumber('radius');
  const playerMaxHp = bossNumber('playerMaxHp');
  const spawn = pointOf(o.spawn, `${path}.spawn`);
  // Dùng cùng kiểm tra hình học của Trạm phản lực. Điểm hồi sinh nằm tại vị trí xuất phát.
  const start = { ...spawn, radius: base.radius };
  const room = parsePrototype3d({
    ...base,
    spawn,
    checkpoints: [{ ...start, id: 'arena-start' }],
    finish: start,
    platforms: o.platforms,
    walls: o.walls,
    camera: o.camera,
  });

  if (
    !room.platforms.some(
      (p) =>
        p.y === position.y &&
        Math.abs(p.x - position.x) + radius <= p.width / 2 &&
        Math.abs(p.z - position.z) + radius <= p.depth / 2,
    )
  ) {
    throw new ConfigError(`${path}.boss.position: chân boss phải nằm trọn trên sàn`);
  }
  if (Math.hypot(spawn.x - position.x, spawn.z - position.z) <= radius + room.radius) {
    throw new ConfigError(`${path}.spawn: điểm xuất phát chồng lên boss`);
  }

  function attack(name: ThornaAttack) {
    const label = `${path}.attacks.${name}`;
    const spec = obj(attacks[name], label);
    const field = (key: string) => positiveNum(spec[key], `${label}.${key}`);
    const warningSec = num(spec.warningSec, `${label}.warningSec`, { min: 0.5 });
    const activeSec = field('activeSec');
    const damage = field('damage');
    if (damage >= playerMaxHp || damage > 18) {
      throw new ConfigError(`${label}.damage: phải ≤ 18 và thấp hơn máu tối đa của Kai`);
    }
    const warningAudio =
      spec.warningAudio === undefined
        ? undefined
        : parseTone(spec.warningAudio, `${label}.warningAudio`, 0.75 * warningSec);
    const releaseAudio =
      spec.releaseAudio === undefined
        ? undefined
        : parseTone(spec.releaseAudio, `${label}.releaseAudio`, activeSec);
    return { timing: { warningSec, activeSec, damage, warningAudio, releaseAudio }, field };
  }

  const thorns = attack('thorns');
  const lash = attack('lash');
  const roots = attack('roots');
  const bloom = attack('bloom');
  const count = thorns.field('count');
  const spreadDeg = thorns.field('spreadDeg');
  if (!Number.isInteger(count) || count < 3 || count > 9 || spreadDeg >= 180)
    throw new ConfigError(`${path}.attacks.thorns: cần 3–9 gai và góc quạt dưới 180 độ`);
  if (bloom.field('spacing') <= 2 * (bloom.field('radius') + room.radius))
    throw new ConfigError(`${path}.attacks.bloom.spacing: phải để khe né giữa các vùng nguy hiểm`);

  const phaseShiftSec = timing('phaseShiftSec');
  const resultSec = timing('resultSec');
  const stunSec = bloom.field('stunSec');
  const statusPath = `${path}.statusAudio`;
  const status = o.statusAudio === undefined ? undefined : obj(o.statusAudio, statusPath);
  const statusAudio = status && {
    phase: parseTone(status.phase, `${statusPath}.phase`, phaseShiftSec),
    stunned: parseTone(status.stunned, `${statusPath}.stunned`, stunSec),
    victory: parseTone(status.victory, `${statusPath}.victory`, resultSec),
    defeat: parseTone(status.defeat, `${statusPath}.defeat`, resultSec),
  };

  return {
    room: { ...room, checkpoints: [] },
    scenery,
    serviceAnimation,
    climateAnimation,
    waterAnimation,
    combatAudio,
    statusAudio,
    boss: {
      position,
      radius,
      height: bossNumber('height'),
      maxHp: bossNumber('maxHp'),
      playerMaxHp,
      boltDamage: bossNumber('boltDamage'),
    },
    timing: {
      openingSec: timing('openingSec'),
      recoverySec: timing('recoverySec'),
      invulnerabilitySec: timing('invulnerabilitySec'),
      phaseShiftSec,
      resultSec,
    },
    attacks: {
      thorns: {
        ...thorns.timing,
        count,
        spreadDeg,
        speed: thorns.field('speed'),
        range: thorns.field('range'),
        halfWidth: thorns.field('halfWidth'),
      },
      lash: {
        ...lash.timing,
        range: lash.field('range'),
        halfWidth: lash.field('halfWidth'),
        height: lash.field('height'),
      },
      roots: {
        ...roots.timing,
        radius: roots.field('radius'),
        spacing: roots.field('spacing'),
        height: roots.field('height'),
      },
      bloom: {
        ...bloom.timing,
        radius: bloom.field('radius'),
        spacing: bloom.field('spacing'),
        height: bloom.field('height'),
        stunSec,
      },
    },
  };
}
