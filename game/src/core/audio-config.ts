import { ConfigError, arr, isObject, num, obj, positiveNum, str } from './json-check';

const BUSES = ['master', 'music', 'sfx', 'alert', 'ui'] as const;
type AudioBus = (typeof BUSES)[number];
export type SampleBus = 'sfx' | 'alert' | 'ui';

export type AudioSettings = Record<AudioBus, number> & { version: 1; muted: boolean };

export interface VerdantTone {
  durationSec: number;
  startHz: number;
  endHz: number;
  gain: number;
  overtone: number;
  peakAt: number;
  tremoloHz: number;
  noiseMix: number;
}

export interface AudioConfig {
  defaults: AudioSettings;
  sliderSteps: number;
  sliderCurve: number;
  uiConfirm: VerdantTone;
  music: MusicConfig | undefined;
}

export interface MusicTrack {
  loopSec: number;
  stems: readonly { file: string; gain: number }[];
}

export interface MusicConfig {
  prologue: MusicTrack;
  boss: MusicTrack;
  layerFadeSec: number;
  outcomeFadeSec: number;
  pauseGain: number;
  warningGain: number;
  stunnedPeakGain: number;
}

export function parseGain(value: unknown, path: string) {
  const level = num(value, path, { min: 0 });
  if (level > 1) throw new ConfigError(`${path}: âm lượng phải ≤ 1`);
  return level;
}

export function parseTone(raw: unknown, path: string, maxDurationSec: number): VerdantTone {
  const cue = obj(raw, path);
  const durationSec = positiveNum(cue.durationSec, `${path}.durationSec`);
  if (durationSec > maxDurationSec) {
    throw new ConfigError(`${path}.durationSec: phải ≤ ${maxDurationSec} giây`);
  }
  const peakAt = positiveNum(cue.peakAt, `${path}.peakAt`);
  if (peakAt >= 1) throw new ConfigError(`${path}.peakAt: phải nằm giữa 0 và 1`);
  return {
    durationSec,
    peakAt,
    startHz: positiveNum(cue.startHz, `${path}.startHz`),
    endHz: positiveNum(cue.endHz, `${path}.endHz`),
    gain: parseGain(cue.gain, `${path}.gain`),
    overtone: parseGain(cue.overtone, `${path}.overtone`),
    tremoloHz: num(cue.tremoloHz ?? 0, `${path}.tremoloHz`, { min: 0 }),
    noiseMix: parseGain(cue.noiseMix ?? 0, `${path}.noiseMix`),
  };
}

function isSliderLevel(value: unknown, steps: number): value is number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1) return false;
  return Math.abs(value * steps - Math.round(value * steps)) < 1e-6;
}

function parseMusic(raw: unknown): MusicConfig {
  const path = 'audio.music';
  const spec = obj(raw, path);
  function track(key: 'prologue' | 'boss', count: number): MusicTrack {
    const label = `${path}.${key}`;
    const track = obj(spec[key], label);
    const bpm = positiveNum(track.bpm, `${label}.bpm`);
    const bars = positiveNum(track.bars, `${label}.bars`);
    if (!Number.isSafeInteger(bars)) throw new ConfigError(`${label}.bars: cần số ô nhịp nguyên`);
    const stems = arr(track.stems, `${label}.stems`).map((value, i) => {
      const at = `${label}.stems[${i}]`;
      const stem = obj(value, at);
      const file = str(stem.file, `${at}.file`);
      if (!/^[a-z0-9-]+\.m4a$/.test(file))
        throw new ConfigError(`${at}.file: cần tên tệp M4A trong thư mục asset`);
      return { file, gain: parseGain(stem.gain, `${at}.gain`) };
    });
    if (stems.length !== count || new Set(stems.map(({ file }) => file)).size !== count)
      throw new ConfigError(`${label}.stems: cần ${count} lớp riêng biệt`);
    return { loopSec: (bars * 4 * 60) / bpm, stems };
  }
  return {
    prologue: track('prologue', 1),
    boss: track('boss', 3),
    layerFadeSec: positiveNum(spec.layerFadeSec, `${path}.layerFadeSec`),
    outcomeFadeSec: positiveNum(spec.outcomeFadeSec, `${path}.outcomeFadeSec`),
    pauseGain: parseGain(spec.pauseGain, `${path}.pauseGain`),
    warningGain: parseGain(spec.warningGain, `${path}.warningGain`),
    stunnedPeakGain: parseGain(spec.stunnedPeakGain, `${path}.stunnedPeakGain`),
  };
}

export function parseAudioConfig(raw: unknown): AudioConfig {
  const spec = obj(raw, 'audio');
  const buses = obj(spec.buses, 'audio.buses');
  const mix = obj(spec.mix, 'audio.mix');
  const sliderSteps = 1 / positiveNum(mix.sliderStep, 'audio.mix.sliderStep');
  if (!Number.isSafeInteger(sliderSteps) || sliderSteps < 1) {
    throw new ConfigError('audio.mix.sliderStep: phải chia đoạn 0–1 thành các nấc bằng nhau');
  }
  const defaults: AudioSettings = {
    version: 1,
    master: 0,
    music: 0,
    sfx: 0,
    alert: 0,
    ui: 0,
    muted: false,
  };
  for (const bus of BUSES) {
    const path = `audio.buses.${bus}`;
    const level = obj(buses[bus], path).default;
    if (!isSliderLevel(level, sliderSteps))
      throw new ConfigError(`${path}.default: cần một mức từ 0 đến 1 theo nấc âm lượng`);
    defaults[bus] = level;
  }
  return {
    defaults,
    sliderSteps,
    sliderCurve: positiveNum(mix.sliderCurve, 'audio.mix.sliderCurve'),
    uiConfirm: parseTone(spec.uiConfirm, 'audio.uiConfirm', 1),
    music: spec.music === undefined ? undefined : parseMusic(spec.music),
  };
}

export function parseAudioSettings(
  raw: unknown,
  { defaults, sliderSteps }: AudioConfig,
): AudioSettings {
  const settings = { ...defaults };
  if (!isObject(raw) || raw.version !== settings.version) return settings;
  for (const bus of BUSES) {
    if (isSliderLevel(raw[bus], sliderSteps)) settings[bus] = raw[bus];
  }
  if (typeof raw.muted === 'boolean') settings.muted = raw.muted;
  return settings;
}
