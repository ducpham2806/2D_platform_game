import { isObject } from '../core/json-check';
import type { ThornaAttack } from '../core/thorna-arena-config';
import type { Objective3, PrototypeRoom } from '../logic/prototype3d/room';
import { ThornaRoom, type ThornaOutcome, type ThornaPhase } from '../logic/prototype3d/thorna-room';
import { FrameStats } from '../logic/telemetry/frame-stats';

const rounded = (value: number) => Math.round(value * 10) / 10;
const ratingOptions = ['1', '2', '3', '4', '5'];
const optionalG1Options = {
  inputMethod: ['keyboard', 'touch', 'mixed', 'other'],
  jumpRating: ratingOptions,
  dashRating: ratingOptions,
  shootRating: ratingOptions,
  wouldContinue: ['yes', 'no', 'unsure'],
} as const;
type G1Field = keyof typeof optionalG1Options;
const feedbackByPage = {
  'prototype-3d': ['device', 'landing', 'section', 'animation', 'notes'],
  'thorna-arena': ['device', 'telegraph', 'attack', 'notes'],
} as const;
type MeasuredPage = keyof typeof feedbackByPage;
type FeedbackField = (typeof feedbackByPage)[MeasuredPage][number] | G1Field;
type RoomFeedback = Partial<Record<FeedbackField, string>>;

const g1Fields = Object.keys(optionalG1Options) as G1Field[];

function roomFeedbackFields(page: MeasuredPage): readonly FeedbackField[] {
  return page === 'prototype-3d' ? [...feedbackByPage[page], ...g1Fields] : feedbackByPage[page];
}

export function roomFeedback(page: MeasuredPage, data: FormData): RoomFeedback {
  const feedback: RoomFeedback = {};
  for (const name of feedbackByPage[page]) feedback[name] = String(data.get(name) ?? '').trim();
  if (page === 'prototype-3d') {
    for (const name of g1Fields) {
      const value = data.get(name);
      const options: readonly string[] = optionalG1Options[name];
      // Missing answers stay absent, including on resubmission of a saved v1 report.
      if (typeof value === 'string' && options.includes(value)) feedback[name] = value;
    }
  }
  return feedback;
}

interface RoomFrameMetrics {
  fpsAverage: number | null;
  fpsMedian: number | null;
  // Absent in reports saved before the histogram limit was exported.
  fpsMedianUpperBound?: number | null;
  slowFramePct: number | null;
  frames: number;
  activeMs: number;
}

export function roomFrameMetrics(stats: FrameStats): RoomFrameMetrics {
  const upperBound = stats.fpsMedianUpperBound;
  return {
    fpsAverage: stats.realMs ? rounded((1000 * stats.frames) / stats.realMs) : null,
    fpsMedian: stats.frames && upperBound === null ? rounded(stats.fpsMedian) : null,
    fpsMedianUpperBound: upperBound,
    slowFramePct: stats.frames ? rounded(stats.slowFramePct) : null,
    frames: stats.frames,
    activeMs: Math.round(stats.realMs),
  };
}

type RoomViewport = { width: number; height: number; dpr: number };

const readViewport = (): RoomViewport => ({
  width: innerWidth,
  height: innerHeight,
  dpr: devicePixelRatio,
});

interface RoomReport {
  version: 1;
  page: MeasuredPage;
  submissionId?: string;
  readonly capture?: Readonly<RoomCapture>;
  quality: 'low' | 'default';
  art: 'gray' | 'glb' | 'fallback';
  navigation: string | undefined;
  viewport: RoomViewport;
  browser: string;
  metrics: RoomFrameMetrics & { loadMs: number | null };
  run: {
    finished: boolean;
    elapsedSec: number;
    checkpoint: number;
    falls: number;
    fallsBySection?: Record<Objective3, number>;
    arena?: {
      outcome: ThornaOutcome | null;
      phase: ThornaPhase;
      bossHp: number;
      playerHp: number;
      warningCues: ThornaAttack[];
    };
  };
  feedback?: RoomFeedback;
}

interface RoomCapture {
  capturedAtUtc?: string;
  artifactSha256?: string;
}

export function roomCapture(now: Date, artifact: string | undefined): RoomCapture | undefined {
  const capturedAtUtc = Number.isFinite(now.getTime()) ? now.toISOString() : undefined;
  const artifactSha256 = artifact && /^[\da-f]{64}$/.test(artifact) ? artifact : undefined;
  if (capturedAtUtc === undefined && artifactSha256 === undefined) return undefined;
  return {
    ...(capturedAtUtc === undefined ? {} : { capturedAtUtc }),
    ...(artifactSha256 === undefined ? {} : { artifactSha256 }),
  };
}

function isNonnegativeNumber(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isNumberOrNull(value: unknown) {
  return value === null || isNonnegativeNumber(value);
}

// A local report may outlive a previous build or be partially restored.
// Validate the fields read by the dialog; preserve the rest of a valid v1 export.
function isSavedReport(value: unknown, page: MeasuredPage): value is RoomReport {
  if (!isObject(value) || value.version !== 1 || value.page !== page) return false;
  const { metrics, run, feedback } = value;
  if (!isObject(metrics) || !isObject(run) || !isNumberOrNull(metrics.loadMs)) return false;
  for (const field of ['fpsAverage', 'fpsMedian', 'fpsMedianUpperBound']) {
    if (metrics[field] !== undefined && !isNumberOrNull(metrics[field])) return false;
  }
  if (page === 'thorna-arena') {
    const { arena } = run;
    if (!isObject(arena) || ![1, 2, 3].some((phase) => phase === arena.phase)) return false;
    if (
      !Array.isArray(arena.warningCues) ||
      !arena.warningCues.every((cue) => typeof cue === 'string')
    )
      return false;
  } else if (run.arena !== undefined || !isNonnegativeNumber(run.falls)) {
    return false;
  }
  return (
    feedback === undefined ||
    (isObject(feedback) &&
      feedbackByPage[page].every(
        (key) => feedback[key] === undefined || typeof feedback[key] === 'string',
      ))
  );
}

export class RoomMeasurement {
  private stats = new FrameStats(1000 / 30, Infinity);
  private prevFrame: number | undefined;
  private firstEligibleFrame = 0;
  private layoutViewport: RoomViewport | undefined;
  private sampledViewport: RoomViewport | undefined;
  private loadMs: number | undefined;
  private fallback = false;
  private readonly warningCues = new Set<ThornaAttack>();
  private fallsBySection: Record<Objective3, number> = { cross: 0, relay: 0, ridge: 0, exit: 0 };
  private readonly artifactSha256: string | undefined;

  constructor(
    private readonly low: boolean,
    private readonly gray: boolean,
    private readonly session: string | null,
    private readonly page: MeasuredPage,
  ) {
    const artifact = page === 'thorna-arena' ? 'cv-thorna-arena' : 'cv-prototype3d';
    this.artifactSha256 = document.querySelector<HTMLMetaElement>(
      `meta[name="${artifact}-artifact-sha256"]`,
    )?.content;
    for (const group of document.querySelectorAll<HTMLElement>('[data-measure-page]')) {
      group.hidden = group.dataset.measurePage !== page;
      const select = group.querySelector('select');
      if (select) select.disabled = group.hidden;
    }
  }

  setFallback(enabled: boolean) {
    this.fallback = enabled;
  }

  ready() {
    this.loadMs ??= performance.now();
  }

  recordViewport() {
    const viewport = readViewport();
    if (
      [viewport.width, viewport.height, viewport.dpr].every(Number.isFinite) &&
      viewport.width >= 1 &&
      viewport.height >= 1 &&
      viewport.dpr > 0
    )
      this.layoutViewport = viewport;
  }

  breakFrames() {
    this.prevFrame = undefined;
    this.firstEligibleFrame = performance.now();
  }

  restart() {
    this.breakFrames();
    this.stats = new FrameStats(1000 / 30, Infinity);
    this.sampledViewport = undefined;
    this.warningCues.clear();
    for (const section of ['cross', 'relay', 'ridge', 'exit'] as const)
      this.fallsBySection[section] = 0;
  }

  frame(now: number) {
    if (document.hidden) {
      this.breakFrames();
      return;
    }
    // RAF timestamps are shared across callbacks and may predate the phase event.
    // Neither those callbacks nor a backward timestamp may seed a measured interval.
    if (
      !Number.isFinite(now) ||
      now < this.firstEligibleFrame ||
      (this.prevFrame !== undefined && now <= this.prevFrame)
    )
      return;
    if (this.prevFrame !== undefined) {
      const frames = this.stats.frames;
      this.stats.add(now - this.prevFrame);
      if (this.stats.frames !== frames) this.sampledViewport = this.layoutViewport;
    }
    this.prevFrame = now;
  }

  fall(section: Objective3, count: number) {
    this.fallsBySection[section] += count;
  }

  warn(attack: ThornaAttack) {
    this.warningCues.add(attack);
  }

  private get storageKey() {
    const prefix = this.page === 'thorna-arena' ? 'thorna-arena' : 'prototype3d';
    return `${prefix}:measurement:${this.session ?? 'standalone'}`;
  }

  get savedReport(): RoomReport | undefined {
    try {
      const copy = localStorage.getItem(this.storageKey);
      if (!copy) return undefined;
      const report: unknown = JSON.parse(copy);
      if (isSavedReport(report, this.page)) return report;
    } catch {
      // The textarea remains available when storage is blocked or the copy cannot be read.
    }
    return undefined;
  }

  private saveCopy(json: string): boolean {
    try {
      localStorage.setItem(this.storageKey, json);
      return true;
    } catch {
      return false;
    }
  }

  openSaved() {
    const report = this.savedReport;
    if (!report) return false;
    this.showReport(report, true);
    return true;
  }

  open(world: PrototypeRoom) {
    const navigation = performance.getEntriesByType('navigation')[0] as
      PerformanceNavigationTiming | undefined;
    const metrics = {
      loadMs: this.loadMs === undefined ? null : rounded(this.loadMs),
      ...roomFrameMetrics(this.stats),
    };
    const capture = roomCapture(new Date(), this.artifactSha256);
    this.showReport({
      version: 1,
      page: this.page,
      ...(capture === undefined ? {} : { capture }),
      quality: this.low ? 'low' : 'default',
      art: this.gray ? 'gray' : this.fallback ? 'fallback' : 'glb',
      navigation: navigation?.type,
      viewport: this.sampledViewport ?? readViewport(),
      browser: navigator.userAgent,
      metrics,
      run: {
        finished: world.finished,
        elapsedSec: rounded(world.elapsed),
        checkpoint: world.checkpoint + 1,
        falls: world.falls,
        ...(world instanceof ThornaRoom
          ? {
              arena: {
                outcome: world.outcome ?? null,
                phase: world.boss.phase,
                bossHp: world.boss.hp,
                playerHp: world.playerHp,
                warningCues: [...this.warningCues],
              },
            }
          : { fallsBySection: { ...this.fallsBySection } }),
      },
    });
  }

  private showReport(report: RoomReport, fromStorage = false) {
    const feedbackFields = roomFeedbackFields(report.page);
    const dialog = document.querySelector<HTMLDialogElement>('#measure-dialog')!;
    const form = document.querySelector<HTMLFormElement>('#measure-form')!;
    const button = document.querySelector<HTMLButtonElement>('#measure-save')!;
    const status = document.querySelector<HTMLElement>('#measure-status')!;
    const output = document.querySelector<HTMLTextAreaElement>('#measure-json')!;
    const stats = document.querySelector<HTMLElement>('#measure-stats')!;
    const { metrics } = report;
    const load =
      metrics.loadMs === null ? 'Đang đo tải' : `Tải ${(metrics.loadMs / 1000).toFixed(2)} s`;
    const median =
      metrics.fpsMedianUpperBound === undefined
        ? ''
        : ` · ${metrics.fpsMedianUpperBound === null ? (metrics.fpsMedian ?? '—') : `≤${metrics.fpsMedianUpperBound}`} FPS trung vị`;
    const progress = report.run.arena
      ? `pha ${report.run.arena.phase} · ${report.run.arena.warningCues.length}/4 đòn đã báo`
      : `${report.run.falls} lần rơi`;
    stats.textContent = `${load} · ${metrics.fpsAverage ?? '—'} FPS trung bình${median} · ${progress}`;
    form.reset();
    const saved = report.feedback;
    let latestFeedback = saved;
    let submissionId = report.submissionId;
    // Older saved V1 reports may predate optional feedback, but are still exportable.
    status.hidden = !fromStorage;
    status.textContent = fromStorage ? 'Đã mở bản lưu trên trình duyệt.' : '';
    output.parentElement!.hidden = !fromStorage;
    output.value = fromStorage ? JSON.stringify(report) : '';
    if (saved) {
      for (const name of feedbackFields) {
        const field = form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement;
        field.value = saved[name] ?? '';
      }
    }
    document.querySelector<HTMLButtonElement>('#measure-close')!.onclick = () => dialog.close();
    const stillShown = () => dialog.open && form.onsubmit === submit;
    const submit = async (event: SubmitEvent) => {
      event.preventDefault();
      if (!stillShown() || button.disabled) return;
      const feedback = roomFeedback(report.page, new FormData(form));
      if (
        !submissionId ||
        !/^[\da-f]{32}$/.test(submissionId) ||
        feedbackFields.some((name) => (feedback[name] ?? '') !== (latestFeedback?.[name] ?? ''))
      ) {
        // getRandomValues cũng dùng được trên đường HTTP của máy thử.
        submissionId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
          n.toString(16).padStart(2, '0'),
        ).join('');
      }
      const json = JSON.stringify({
        ...report,
        feedback,
        submissionId,
      });
      latestFeedback = feedback;
      const savedLocally = this.saveCopy(json);
      output.parentElement!.hidden = false;
      output.value = json;
      status.hidden = false;
      status.textContent = savedLocally
        ? 'Đã lưu trên trình duyệt. Có thể sao chép dữ liệu bên dưới.'
        : 'Hãy sao chép dữ liệu bên dưới để giữ kết quả.';
      status.scrollIntoView({ block: 'nearest' });
      if (!this.session) return;
      button.disabled = true;
      try {
        const url = new URL('./__prototype3d-report', location.href);
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Playtest-Session': this.session },
          body: json,
        });
        if (response.status !== 201) throw new Error('Máy chủ chưa nhận báo cáo');
        if (stillShown()) status.textContent = 'Đã lưu kết quả trên máy chạy bản thử.';
      } catch {
        if (!stillShown()) return;
        status.textContent = savedLocally
          ? 'Đã lưu trên trình duyệt. Hãy sao chép dữ liệu bên dưới hoặc gửi lại qua Wi-Fi.'
          : 'Chưa lưu được qua Wi-Fi. Hãy sao chép dữ liệu bên dưới.';
      } finally {
        if (stillShown()) button.disabled = false;
      }
    };
    // This opening owns its own Save button and asynchronous status updates.
    button.disabled = false;
    form.onsubmit = submit;
    dialog.showModal();
  }
}
