import { parseAudioConfig } from '../core/audio-config';
import { parsePrototype3d } from '../core/prototype3d-config';
import {
  parseThornaArena,
  type ThornaArenaConfig,
  type ThornaStatus,
} from '../core/thorna-arena-config';
import { FixedStep } from '../logic/fixed-step';
import { stationFeedback, stationFeedbackState } from '../logic/audio/station-feedback';
import { PrototypeRoom, type Objective3, type RoomInput } from '../logic/prototype3d/room';
import { ThornaRoom, type ThornaOutcome } from '../logic/prototype3d/thorna-room';
import { bindAudioPanel, loadAudioSettings } from './audio-panel';
import { PrototypeInput } from './input';
import { RoomMeasurement } from './measurement';
import { loadModels, loadVerdantScenery } from './models';
import { installOhMyGamePlaytest } from './ohmygame-playtest';
import { RoomMusic } from './room-music';
import { loadThornaAsset } from './thorna-asset';
import { VerdantAudio } from './verdant-audio';
import { PrototypeView } from './view';
import './style.css';

type Phase = 'loading' | 'ready' | 'playing' | 'paused' | 'finished' | 'error';

const OBJECTIVES: Record<Objective3, readonly [string, string]> = {
  cross: ['Vượt dãy bục đầu', 'Theo mũi tên và nhảy sang bục lệch chiều sâu.'],
  relay: ['Bắn lõi màu hổ phách', 'Hướng Kai về phía lõi để mở cổng.'],
  ridge: ['Lên sàn trên', 'Qua khúc cua bên phải rồi nhảy qua hai bục.'],
  exit: ['Tới vòng thoát', 'Theo mũi tên qua vòng cầu đến sàn cuối.'],
};

const RELAY_AIMED_DETAIL = 'Đã ngắm đúng lõi. Bấm Bắn để mở cổng.';

const THORNA_RESULTS: Record<ThornaOutcome, readonly [string, string]> = {
  victory: ['Đã hạ Thorna', 'Kai đã vượt qua trận đấu ở Verdant.'],
  defeat: ['Kai gục ngã', 'Thử lại và né ra ngoài vùng báo đòn.'],
};

const THORNA_CUES = {
  thorns: ['Gai Quạt', 'Ra khỏi các đường báo hoặc nhảy qua gai.'],
  lash: ['Dây Quất', 'Nhảy hoặc thoát khỏi dải quét sát sàn.'],
  roots: ['Rễ Trồi', 'Rời vòng báo hoặc lên bục.'],
  bloom: ['Hoa Nở', 'Đứng ở khe giữa các vòng hoặc lên bục.'],
} as const;

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Thiếu phần tử ${id}`);
  return found as T;
}

const canvas = element<HTMLCanvasElement>('viewport');
const pause = element<HTMLButtonElement>('pause');
const proceed = element<HTMLButtonElement>('proceed');
const restart = element<HTMLButtonElement>('restart');
const briefing = element('briefing');
const mission = element('mission');
const toast = element('toast');
const time = element('time');
const liveStats = element('live-stats');
const checkpoints = element('checkpoints');
const objectiveLabel = element('objective-label');
const objective = element('objective-text');
const detail = element('objective-detail');
const title = element('brief-title');
const description = element('brief-description');
const results = element('results');
const audioOpen = element<HTMLButtonElement>('audio-open');
const audioQuick = element<HTMLButtonElement>('audio-quick');
const audioDialog = element<HTMLDialogElement>('audio-dialog');
const measureDialog = element<HTMLDialogElement>('measure-dialog');
const rotateDialog = element<HTMLDialogElement>('rotate-dialog');
const portrait = matchMedia('(pointer: coarse) and (orientation: portrait)');
const touch = element('touch');
const roomSwitch = element<HTMLAnchorElement>('room-switch');
const kaiHp = element('kai-hp');
const thornaHp = element('thorna-hp');
const input = new PrototypeInput(
  element('steer'),
  element('jump'),
  element('dash'),
  element('shoot'),
);
const params = new URLSearchParams(location.search);
const gray = params.get('gray') === '1';
const low = params.get('q') === 'low';
const arenaMode = params.get('arena') === 'thorna';
const measurement =
  params.get('measure') === '1'
    ? new RoomMeasurement(
        low,
        gray,
        params.get('session'),
        arenaMode ? 'thorna-arena' : 'prototype-3d',
      )
    : undefined;
const openMeasurement = element<HTMLButtonElement>('measure-open');
const savedMeasurement = element<HTMLButtonElement>('measure-saved');

let phase: Phase = 'loading';
let world: PrototypeRoom | undefined;
let arenaConfig: ThornaArenaConfig | undefined;
let clock: FixedStep | undefined;
let view: PrototypeView | undefined;
let verdantAudio: VerdantAudio | undefined;
let stationAudio: ReturnType<typeof parseAudioConfig>['station'];
let toastUntil = 0;
let lastFrame = 0;

installOhMyGamePlaytest(window, params, () => ({
  phase,
  room: arenaMode ? 'thorna-arena' : 'prototype-3d',
  gray,
  low,
  world,
}));

function labelTime(seconds: number) {
  const elapsed = Math.floor(seconds);
  return `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;
}

function setText(node: HTMLElement, value: string) {
  if (node.textContent !== value) node.textContent = value;
}

function configureRoomLink() {
  const query = new URLSearchParams();
  if (!arenaMode) query.set('arena', 'thorna');
  if (gray) query.set('gray', '1');
  if (low) query.set('q', 'low');
  if (params.get('debug') === '1') query.set('debug', '1');
  if (params.get('ohmygamePlaytest') === '1') query.set('ohmygamePlaytest', '1');
  roomSwitch.href = query.size ? `?${query}` : './';
  if (!arenaMode) return;
  document.body.classList.add('arena');
  document.title = 'Cyber Vanguard · Đấu trường Verdant';
  canvas.setAttribute('aria-label', 'Đấu trường Verdant');
  element('room-label').textContent = 'VERDANT';
  element('checkpoint-stat').hidden = true;
  element('kai-health').hidden = false;
  element('thorna-health').hidden = false;
  roomSwitch.textContent = 'Về Trạm phản lực';
}

function phaseTo(value: Phase, error?: string, preserveFocus = false) {
  const focused = preserveFocus || value === phase ? null : document.activeElement;
  const focusWasPlaying = focused === canvas || focused === pause || touch.contains(focused);
  phase = value;
  document.body.dataset.phase = value;
  input.enabled = value === 'playing';
  input.clear();
  clock?.reset();
  measurement?.breakFrames();
  const live = value === 'playing';
  // A new playing interval does not inherit elapsed time from the previous phase.
  if (live) lastFrame = performance.now();
  verdantAudio?.setRoomState(live ? 'playing' : value === 'paused' ? 'paused' : 'idle');
  if (live && world) verdantAudio?.listenAt(world.position);
  liveStats.hidden = !(live || value === 'paused' || value === 'finished');
  mission.hidden = !live;
  pause.hidden = !live;
  touch.hidden = !live;
  briefing.hidden = live;
  results.hidden = value !== 'finished';
  proceed.hidden = value === 'loading';
  restart.hidden = value !== 'paused';
  audioOpen.hidden = !(value === 'ready' || value === 'paused' || value === 'finished');
  audioQuick.hidden = value !== 'paused';
  openMeasurement.hidden = !measurement || (value !== 'paused' && value !== 'finished');
  savedMeasurement.hidden = (value !== 'ready' && value !== 'error') || !measurement?.savedReport;
  roomSwitch.hidden =
    !!measurement ||
    !(value === 'ready' || value === 'finished' || (arenaMode && value === 'error'));
  toast.hidden = true;
  if (live) {
    // Move off the now-hidden menu without making Space activate Pause.
    if (briefing.contains(focused)) canvas.focus({ preventScroll: true });
    return;
  }
  const finished: readonly [string, string, string] =
    world instanceof ThornaRoom
      ? [...THORNA_RESULTS[world.outcome ?? 'defeat'], 'Chơi lại']
      : ['Đã tới đích', 'Hoàn thành tuyến vượt chướng ngại của Kai.', 'Chơi lại'];
  const headings = {
    loading: ['Trạm phản lực', 'Đang nạp phòng thử…', ''],
    ready: arenaMode
      ? [
          'Đấu trường Verdant',
          'Bắn hạ Thorna bằng Arc Cannon. Quan sát tín hiệu trên sàn rồi né theo chiều sâu.',
          'Bắt đầu',
        ]
      : ['Trạm phản lực', 'Nhảy qua các bục, bắn mở cổng và tới vòng thoát.', 'Bắt đầu'],
    paused: ['Tạm dừng', 'Kai đang đợi tại vị trí hiện tại.', 'Tiếp tục'],
    finished,
    error: ['Không mở được phòng', error ?? 'Có lỗi khi nạp phòng thử.', 'Thử lại'],
  } as const;
  const [header, copy, button] = headings[value];
  title.textContent = header;
  description.textContent = copy;
  proceed.textContent = button;
  if (focusWasPlaying && !proceed.hidden) proceed.focus({ preventScroll: true });
  if (value === 'finished' && world) {
    element('result-time').textContent = labelTime(world.elapsed);
    element('result-falls').textContent = String(world.falls);
    element('result-shots').textContent = String(world.shots);
  }
}

function start() {
  if (!world || portrait.matches) return;
  verdantAudio?.resetMusic();
  world = arenaConfig ? new ThornaRoom(arenaConfig) : new PrototypeRoom(world.config);
  view?.reset();
  measurement?.restart();
  updateHud(world);
  phaseTo('playing');
}

function proceedWithPhase() {
  if (portrait.matches) return;
  if (phase === 'ready' || phase === 'finished') start();
  else if (phase === 'paused') phaseTo('playing');
  else if (phase === 'error') location.reload();
}

function announce(text: string, now: number) {
  toast.textContent = text;
  toast.hidden = false;
  toastUntil = now + 1350;
}

function updateArenaHud(arena: ThornaRoom) {
  const { boss } = arena;
  setText(kaiHp, `${arena.playerHp}/${arena.playerMaxHp}`);
  setText(thornaHp, `${boss.hp}/${boss.maxHp}`);
  if (arena.outcome) {
    // Keep the mission HUD truthful while the existing end-of-fight animation plays.
    mission.classList.remove('warning');
    setText(objectiveLabel, 'KẾT QUẢ');
    const [goal, description] = THORNA_RESULTS[arena.outcome];
    setText(objective, goal);
    setText(detail, description);
    return;
  }
  const cue =
    boss.attack && (boss.state === 'telegraph' || boss.state === 'active')
      ? THORNA_CUES[boss.attack]
      : undefined;
  mission.classList.toggle('warning', cue !== undefined);
  if (!arena.outcome && !cue && arena.isPhaseShifting) {
    setText(objectiveLabel, 'ĐỔI PHA');
    setText(objective, 'Thorna đang đổi pha');
    setText(detail, 'Thorna đang miễn sát thương. Di chuyển để chuẩn bị né đòn tiếp theo.');
    return;
  }
  setText(objectiveLabel, cue ? (boss.state === 'active' ? 'ĐANG RA ĐÒN' : 'BÁO ĐÒN') : 'MỤC TIÊU');
  const [goal, description] =
    cue ??
    (boss.state === 'stunned'
      ? ['Thorna choáng', 'Bắn vào lõi khi Thorna đứng yên.']
      : ['Đấu với Thorna', 'Hướng Kai về Thorna rồi bắn bằng Arc Cannon.']);
  setText(objective, goal);
  setText(detail, description);
}

function updateJetMission(room: PrototypeRoom) {
  if (room.respawnLeft > 0) {
    setText(objectiveLabel, 'HỒI SINH');
    setText(objective, 'Kai đang trở lại');
    setText(
      detail,
      room.checkpoint < 0 ? 'Đang trở lại điểm xuất phát.' : 'Đang trở lại checkpoint.',
    );
    return;
  }
  const goal = room.objective;
  setText(objectiveLabel, 'MỤC TIÊU');
  setText(objective, OBJECTIVES[goal][0]);

  // Match the same aim check as the relay's 3D highlight, without a live alert.
  setText(
    detail,
    goal === 'relay' && room.aimingAtRelay ? RELAY_AIMED_DETAIL : OBJECTIVES[goal][1],
  );
}

function updateHud(room: PrototypeRoom) {
  setText(time, labelTime(room.elapsed));
  setText(checkpoints, `${room.checkpoint + 1}/${room.config.checkpoints.length}`);
  if (room instanceof ThornaRoom) updateArenaHud(room);
  else updateJetMission(room);
}

function stepArena(arena: ThornaRoom, controls: RoomInput) {
  const { hp, phase: bossPhase, state } = arena.boss;
  const { outcome, shots } = arena;
  arena.step(controls);
  if (arena.boss.state === 'telegraph' && arena.boss.attack) {
    const { attack } = arena.boss;
    measurement?.warn(attack);
    const cue = arena.arena.attacks[attack].warningAudio;
    if (state !== 'telegraph' && cue) verdantAudio?.playWarning(cue);
  } else if (state === 'telegraph') {
    verdantAudio?.stopWarning();
  }
  if (arena.shots > shots) verdantAudio?.playEffect('shot');
  if (arena.boss.hp < hp) verdantAudio?.playEffect('hit');
  if (arena.attackReleased) {
    const cue = arena.arena.attacks[arena.attackReleased].releaseAudio;
    if (cue) verdantAudio?.playAttack(cue);
  }

  let status: ThornaStatus | undefined;
  if (arena.outcome !== outcome) {
    verdantAudio?.fadeMusicOnResult();
    status = arena.outcome;
  } else if (arena.boss.phase !== bossPhase) status = 'phase';
  else if (arena.boss.state === 'stunned' && state !== 'stunned') status = 'stunned';
  const cue = status && arena.arena.statusAudio?.[status];
  if (cue) verdantAudio?.playStatus(cue, status === 'phase' ? 'alert' : 'sfx');
}

function frame(now: number) {
  const dt = Math.max(0, Math.min(0.08, (now - (lastFrame || now)) / 1000));
  // A shared RAF timestamp can be earlier than the event that entered gameplay.
  lastFrame = Math.max(lastFrame, now);
  if (!world || !view || !clock) return;
  if (phase === 'playing') {
    measurement?.frame(now);
    const oldCheckpoint = world.checkpoint,
      oldFalls = world.falls,
      oldRelay = world.relayPowered;
    const steps = clock.advance(dt * 1000);
    const arena = world instanceof ThornaRoom ? world : undefined;
    let returned = false;
    for (let i = 0; i < steps; i++) {
      const controls = input.read((world.config.camera.yawDeg * Math.PI) / 180);
      if (arena) stepArena(arena, controls);
      else {
        const before = stationFeedbackState(world);
        const wasReturning = world.respawnLeft > 0;
        world.step(controls);
        returned ||= wasReturning && world.respawnLeft === 0;
        if (stationAudio) {
          for (const cue of stationFeedback(
            before,
            stationFeedbackState(world),
            stationAudio.landMinSpeed,
          ))
            verdantAudio?.playStation(cue);
        }
      }
    }

    verdantAudio?.listenAt(world.position);

    if (arena) verdantAudio?.setBossMusic(arena.boss.phase, arena.boss.state === 'stunned');
    updateHud(world);
    const falls = world.falls - oldFalls;
    if (!arena && falls > 0) measurement?.fall(world.objective, falls);
    if (returned || (arena && falls > 0)) {
      announce(world.checkpoint < 0 ? 'Quay lại điểm xuất phát' : 'Quay lại checkpoint', now);
    } else if (world.relayPowered !== oldRelay) announce('Cổng đã mở', now);
    else if (world.checkpoint > oldCheckpoint) announce('Đã lưu checkpoint', now);
    if (now > toastUntil) toast.hidden = true;
    if (world.finished) phaseTo('finished');
  }
  view.render(world, dt, now / 1000, phase === 'ready', phase === 'paused');
  // Count the first completed render even if Start preceded the first RAF.
  measurement?.ready();
  requestAnimationFrame(frame);
}

// The native button default still clicks even when the global repeat shortcut
// returns early. Focus may already be on Continue after the first Enter.
for (const button of [proceed, pause, restart]) {
  button.addEventListener('keydown', (event) => {
    if (event.repeat && event.key === 'Enter') event.preventDefault();
  });
}
proceed.addEventListener('click', proceedWithPhase);
openMeasurement.addEventListener('click', () => {
  if (world) measurement?.open(world);
});
savedMeasurement.addEventListener('click', () => {
  if (measurement?.openSaved()) return;
  const focused = document.activeElement === savedMeasurement;
  savedMeasurement.hidden = true;
  if (focused && !proceed.hidden) proceed.focus({ preventScroll: true });
});
// Space belongs to the focused native Pause button, not the global jump control.
pause.addEventListener('keydown', (event) => {
  if (event.code === 'Space') event.stopPropagation();
});
pause.addEventListener('click', () => {
  if (phase === 'playing') phaseTo('paused');
});
restart.addEventListener('click', () => {
  if (phase === 'paused') start();
});
window.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.isComposing) return;
  if (
    portrait.matches ||
    audioDialog.open ||
    measureDialog.open ||
    event.repeat ||
    event.altKey ||
    event.metaKey ||
    event.ctrlKey
  )
    return;
  if (
    event.code === 'Enter' &&
    phase !== 'playing' &&
    phase !== 'loading' &&
    !(event.target instanceof HTMLButtonElement) &&
    !(event.target instanceof HTMLAnchorElement)
  ) {
    event.preventDefault();
    proceedWithPhase();
  } else if (event.code === 'KeyP' || event.code === 'Escape') {
    if (phase === 'playing') phaseTo('paused');
    else if (phase === 'paused') phaseTo('playing');
  }
});
function syncOrientation() {
  if (!portrait.matches) {
    if (!rotateDialog.open) return;
    rotateDialog.close();
    if (
      phase === 'paused' &&
      !audioDialog.open &&
      !measureDialog.open &&
      document.activeElement === document.body
    )
      proceed.focus();
    return;
  }
  if (phase === 'playing') phaseTo('paused');
  if (audioDialog.open) verdantAudio?.stopPreview();
  // QB-93: the top layer shields any open dialog without closing it or losing its draft.
  if (!rotateDialog.open) rotateDialog.showModal();
}
rotateDialog.addEventListener('cancel', (event) => event.preventDefault());
if (location.protocol !== 'file:') {
  portrait.addEventListener('change', syncOrientation);
  syncOrientation();
}

function pauseOnBlur() {
  if (phase === 'playing') phaseTo('paused', undefined, true);
  verdantAudio?.suspendInBackground();
}
window.addEventListener('blur', pauseOnBlur);
window.addEventListener('pagehide', pauseOnBlur);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseOnBlur();
});
window.addEventListener('resize', resize);
let retryAfterDialog = false;
function focusRetryAfterDialog() {
  if (!retryAfterDialog || audioDialog.open || measureDialog.open) return;
  retryAfterDialog = false;
  if (phase !== 'error') return;
  const focused = document.activeElement;
  if (
    !focused ||
    focused === document.body ||
    focused === document.documentElement ||
    focused.closest('[hidden], dialog:not([open])')
  )
    proceed.focus({ preventScroll: true });
}
audioDialog.addEventListener('close', focusRetryAfterDialog);
measureDialog.addEventListener('close', focusRetryAfterDialog);
canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  const focused = document.activeElement;
  const wasVisibleMenuControl =
    focused && briefing.contains(focused) && !focused.closest('[hidden]');
  retryAfterDialog ||= audioDialog.open || measureDialog.open;
  view = undefined;
  phaseTo('error', 'Trình duyệt đã ngắt đồ họa. Tải lại để vào phòng thử.');
  if (
    wasVisibleMenuControl &&
    focused.closest('[hidden]') &&
    !document.querySelector('dialog[open]')
  ) {
    // The previously focused menu control cannot be reached after the error.
    proceed.focus({ preventScroll: true });
  }
});

function resize() {
  const bounds = canvas.getBoundingClientRect();
  if (!view) return;
  view.size(bounds.width, bounds.height);
  // Ignore a collapsed canvas when attributing a counted frame to a layout.
  if (
    Number.isFinite(bounds.width) &&
    Number.isFinite(bounds.height) &&
    bounds.width >= 1 &&
    bounds.height >= 1
  )
    measurement?.recordViewport();
}

async function boot() {
  const base = new URL('./', location.href);
  const assets = new URL('assets/prototype3d/', base);
  configureRoomLink();
  try {
    const loadConfig = async (name: string): Promise<unknown> => {
      const response = await fetch(new URL(`data/${name}.json`, base));
      if (!response.ok) throw new Error('Không đọc được dữ liệu phòng thử.');
      return response.json() as Promise<unknown>;
    };
    const [raw, models, rawArena, thorna, scenery, rawAudio] = await Promise.all([
      loadConfig('prototype3d'),
      gray ? undefined : loadModels(assets, arenaMode),
      arenaMode ? loadConfig('thorna-arena') : undefined,
      arenaMode && !gray ? loadThornaAsset(base.href) : undefined,
      arenaMode && !gray ? loadVerdantScenery(assets) : undefined,
      loadConfig('audio'),
    ]);
    const config = parsePrototype3d(raw);
    const audioConfig = parseAudioConfig(rawAudio);
    stationAudio = audioConfig.station;
    const music = audioConfig.music;
    const audioSettings = loadAudioSettings(audioConfig);
    arenaConfig = arenaMode ? parseThornaArena(rawArena, config) : undefined;
    world = arenaConfig ? new ThornaRoom(arenaConfig) : new PrototypeRoom(config);
    clock = new FixedStep(world.config.stepSec * 1000, 5);
    const arenaView = arenaConfig
      ? {
          thorna,
          backdrop: {
            modules: scenery,
            placements: arenaConfig.scenery,
            serviceAnimation: arenaConfig.serviceAnimation,
            climateAnimation: arenaConfig.climateAnimation,
            waterAnimation: arenaConfig.waterAnimation,
          },
        }
      : undefined;
    view = new PrototypeView(canvas, world.config, models, low, arenaView);
    const water = arenaConfig?.waterAnimation;
    const ambience =
      arenaConfig && scenery && water?.audio
        ? {
            config: water.audio,
            placements: arenaConfig.scenery,
            rotorHz: water.pumpRevolutionsPerSec,
            returnFlow: water.returnFlow,
          }
        : undefined;
    verdantAudio = new VerdantAudio(
      audioConfig,
      audioSettings,
      world.config.camera.yawDeg,
      ambience,
      arenaConfig?.combatAudio,
      music &&
        new RoomMusic(
          new URL('assets/audio/', base),
          music,
          arenaMode ? music.boss : music.prologue,
        ),
    );
    bindAudioPanel(audioConfig, audioSettings, verdantAudio, {
      sfx: arenaConfig?.combatAudio?.shot,
      alert: arenaConfig?.attacks.thorns.warningAudio,
    });
    measurement?.setFallback(
      arenaMode && !gray && (!thorna || models?.terrain !== 'verdant' || !scenery),
    );
    resize();
    element('view-mode').hidden = !gray;
    phaseTo('ready');
    if (params.get('debug') === '1') {
      Object.assign(window, {
        cv3d: () => {
          const w = world!;
          const arena = w instanceof ThornaRoom ? w : undefined;
          return {
            phase,
            gray,
            low,
            position: { ...w.position },
            grounded: w.grounded,
            facing: { ...w.facing },
            camera: view?.camera.position.toArray(),
            yawDeg: config.camera.yawDeg,
            clip: w.clip,
            kaiPose: view?.kaiSnapshot,
            elapsed: w.elapsed,
            falls: w.falls,
            shots: w.shots,
            checkpoint: w.checkpoint,
            relayPowered: w.relayPowered,
            aimingAtRelay: w.aimingAtRelay,
            finished: w.finished,
            ...(arena && {
              boss: {
                ...arena.boss,
                position: { ...arena.boss.position },
                facing: { ...arena.boss.facing },
              },
              zones: arena.zones.map((zone) => ({ ...zone })),
              thorns: arena.thorns.map((thorn) => ({
                id: thorn.id,
                position: { ...thorn.position },
              })),
              playerHp: arena.playerHp,
              outcome: arena.outcome,
              arenaPose: view?.thornaSnapshot,
              service: view?.serviceSnapshot,
              fanAngles: view?.fanAngles,
              roofVentAngles: view?.roofVentAngles,
            }),
          };
        },
      });
    }
    requestAnimationFrame(frame);
  } catch (error) {
    phaseTo('error', error instanceof Error ? error.message : 'Không thể khởi động phòng thử.');
  }
}

void boot();
