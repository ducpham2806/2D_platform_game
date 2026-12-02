import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseAudioConfig } from '@/core/audio-config';
import { VerdantAudio } from '@/prototype3d/verdant-audio';
import data from '../../03-Data/audio.json';
class Param {
  value = 0;
  cancelScheduledValues() {}
  setTargetAtTime(value: number) {
    this.value = value;
  }
  setValueAtTime(value: number) {
    this.value = value;
  }
}
class Gain {
  gain = new Param();
  target: unknown;
  connect(target: unknown) {
    this.target = target;
    return target;
  }
}
class Source {
  buffer: { duration: number } | undefined;
  detune = new Param();
  target: unknown;
  onended: (() => void) | undefined;
  start = vi.fn();
  stop = vi.fn();
  disconnect = vi.fn();
  connect(target: unknown) {
    this.target = target;
    return target;
  }
  end() {
    this.onended?.();
  }
}
class Context {
  static current: Context;
  state = 'running';
  sampleRate = 8000;
  currentTime = 0;
  destination = {};
  gains: Gain[] = [];
  sources: Source[] = [];
  suspend = vi.fn(async () => {
    this.state = 'suspended';
  });
  resume = vi.fn(async () => {
    this.state = 'running';
  });
  close = vi.fn(async () => {});
  constructor() {
    Context.current = this;
  }
  createGain() {
    const node = new Gain();
    this.gains.push(node);
    return node;
  }
  createBuffer(_channels: number, length: number, sampleRate: number) {
    const samples = new Float32Array(length);
    return { duration: length / sampleRate, getChannelData: () => samples };
  }
  createBufferSource() {
    const node = new Source();
    this.sources.push(node);
    return node;
  }
}
const config = parseAudioConfig(data);
function player(overrides = {}) {
  return new VerdantAudio(
    config,
    { ...config.defaults, ...overrides },
    30,
    undefined,
    undefined,
    undefined,
  );
}
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('window', { setTimeout, clearTimeout });
  vi.stubGlobal('AudioContext', Context);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
describe('Âm tạm Trạm phản lực — bus và vòng đời', () => {
  it('SFX=0 chặn hành động nhưng relay UI vẫn phát; UI=0 chặn kết quả', () => {
    const audio = player({ sfx: 0 });
    audio.setRoomState('playing');
    expect(audio.playStation('jump')).toBe(false);
    expect(Context.current.sources).toHaveLength(0);
    expect(audio.playStation('relay')).toBe(true);
    const source = Context.current.sources[0]!;
    const ui = source.target as Gain;
    expect(ui.gain.value).toBeCloseTo(config.defaults.ui ** config.sliderCurve);
    expect((ui.target as Gain).target).toBe(Context.current.destination);
    audio.setSettings({ ...config.defaults, ui: 0 });
    expect(source.stop).toHaveBeenCalledOnce();
    expect(audio.playStation('finish')).toBe(false);
  });
  it('mute và master=0 không tạo nguồn hoặc dịch biến thể', () => {
    const audio = player({ muted: true });
    audio.setRoomState('playing');
    expect(audio.playStation('jump')).toBe(false);
    expect(Context.current.sources).toHaveLength(0);
    audio.setSettings({ ...config.defaults, master: 0 });
    expect(audio.playStation('jump')).toBe(false);
    audio.setSettings(config.defaults);
    expect(audio.playStation('jump')).toBe(true);
    expect(Context.current.sources[0]!.detune.value).toBe(config.station!.cues.jump.pitchCents[0]);
  });
  it('tạm dừng ngắt âm đang phát và tiếp tục không phát lại cue cũ', () => {
    const audio = player();
    audio.setRoomState('playing');
    audio.playStation('dash');
    const source = Context.current.sources[0]!;
    audio.setRoomState('paused');
    expect(source.stop).toHaveBeenCalledOnce();
    expect(audio.playStation('shot')).toBe(false);
    audio.setRoomState('playing');
    expect(Context.current.sources).toHaveLength(1);
  });
  it('cue finish sống qua idle, hết tự nhiên rồi context mới nghỉ', async () => {
    const audio = player();
    audio.setRoomState('playing');
    expect(audio.playStation('finish')).toBe(true);
    const source = Context.current.sources[0]!;
    audio.setRoomState('idle');
    await vi.advanceTimersByTimeAsync(1000);
    expect(source.stop).not.toHaveBeenCalled();
    expect(Context.current.suspend).not.toHaveBeenCalled();
    expect(audio.playStation('finish')).toBe(false);
    source.end();
    await vi.advanceTimersByTimeAsync(120);
    expect(Context.current.suspend).toHaveBeenCalledOnce();
  });
  it('retry hoặc tab ẩn ngắt finish; trở lại không phát đuôi âm cũ', () => {
    const audio = player();
    audio.setRoomState('playing');
    audio.playStation('finish');
    const first = Context.current.sources[0]!;
    audio.setRoomState('idle');
    audio.resetMusic();
    expect(first.stop).toHaveBeenCalledOnce();
    audio.setRoomState('playing');
    expect(Context.current.sources).toHaveLength(1);
    audio.playStation('finish');
    const second = Context.current.sources[1]!;
    audio.setRoomState('idle');
    audio.suspendInBackground();
    expect(second.stop).toHaveBeenCalledOnce();
    expect(audio.playStation('finish')).toBe(false);
  });
  it('mute giữa âm kết quả ngắt nguồn, bỏ mute không phát lại', () => {
    const audio = player();
    audio.setRoomState('playing');
    audio.playStation('finish');
    const source = Context.current.sources[0]!;
    audio.setRoomState('idle');
    audio.setSettings({ ...config.defaults, muted: true });
    expect(source.stop).toHaveBeenCalledOnce();
    audio.setSettings(config.defaults);
    expect(Context.current.sources).toHaveLength(1);
  });
  it('mỗi id chỉ giữ một voice, biến thể luân phiên; ended cũ không xóa voice mới', () => {
    const audio = player();
    audio.setRoomState('playing');
    audio.playStation('shot');
    const first = Context.current.sources[0]!;
    audio.playStation('shot');
    const next = Context.current.sources[1]!;
    expect(first.stop).toHaveBeenCalledOnce();
    expect(next.detune.value).toBe(config.station!.cues.shot.pitchCents[1]);
    first.end();
    audio.setRoomState('paused');
    expect(next.stop).toHaveBeenCalledOnce();
    audio.resetMusic();
    audio.setRoomState('playing');
    audio.playStation('shot');
    expect(Context.current.sources[2]!.detune.value).toBe(config.station!.cues.shot.pitchCents[0]);
  });
});
