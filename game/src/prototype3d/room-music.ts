import type { MusicConfig, MusicTrack } from '../core/audio-config';

type Voice = { source: AudioBufferSourceNode; gain: GainNode };

function fade(gain: AudioParam, value: number, now: number, duration: number) {
  const current = gain.value;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(current, now);
  gain.linearRampToValueAtTime(value, now + duration);
}

export class RoomMusic {
  private decoded: Promise<AudioBuffer[] | undefined> | undefined;
  private decodeFailed = false;
  private pending: symbol | undefined;
  private voices: Voice[] = [];
  private phase = 1;
  private stunned = false;

  constructor(
    private readonly assets: URL,
    private readonly settings: MusicConfig,
    private readonly track: MusicTrack,
  ) {}

  private volume(index: number) {
    if (index >= this.phase) return 0;
    const level = this.track.stems[index]!.gain;
    return index === 2 && this.stunned ? level * this.settings.stunnedPeakGain : level;
  }

  get active() {
    return this.voices.length !== 0;
  }

  private async load(context: AudioContext) {
    try {
      const buffers = await Promise.all(
        this.track.stems.map(async ({ file }) => {
          const response = await fetch(new URL(file, this.assets));
          if (!response.ok) throw new Error(file);
          return context.decodeAudioData(await response.arrayBuffer());
        }),
      );
      if (buffers.some(({ duration }) => Math.abs(duration - this.track.loopSec) > 0.005)) {
        throw new Error('Độ dài lớp nhạc không khớp vòng lặp.');
      }
      return buffers;
    } catch (error) {
      console.warn('Phòng thử 3D: chưa phát được nhạc nền.', error);
      return undefined;
    }
  }

  play(context: AudioContext, destination: GainNode, canStart: () => boolean) {
    if (this.active || this.pending) return;
    const pending = (this.pending = Symbol());
    this.decoded ??= this.load(context).then((buffers) => {
      this.decodeFailed = buffers === undefined;
      return buffers;
    });
    void this.decoded.then((buffers) => {
      if (this.pending !== pending) return;
      this.pending = undefined;
      if (!buffers || !canStart()) return;
      const loopEnd = Math.min(this.track.loopSec, ...buffers.map(({ duration }) => duration));
      this.voices = buffers.map((buffer, i) => {
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.loopEnd = loopEnd;
        const gain = context.createGain();
        gain.gain.value = this.volume(i);
        source.connect(gain).connect(destination);
        source.onended = () => {
          source.disconnect();
          gain.disconnect();
          this.voices = this.voices.filter((voice) => voice.source !== source);
        };
        return { source, gain };
      });
      // A single future timestamp keeps all stems on the same sample clock.
      const when = context.currentTime + 0.025;
      for (const { source } of this.voices) source.start(when);
    });
  }

  setPhase(phase: number, stunned: boolean) {
    if (phase === this.phase && stunned === this.stunned) return;
    this.phase = phase;
    this.stunned = stunned;
    this.voices.forEach(({ source, gain }, i) => {
      fade(gain.gain, this.volume(i), source.context.currentTime, this.settings.layerFadeSec);
    });
  }

  reset() {
    this.stop();
    this.setPhase(1, false);
    // Only an explicit new run retries an unavailable track. Keep completed or pending loads.
    if (this.decodeFailed) this.decoded = undefined;
    this.decodeFailed = false;
  }

  stop(duration = 0) {
    this.pending = undefined;
    for (const { source, gain } of this.voices) {
      const now = source.context.currentTime;
      if (duration > 0) fade(gain.gain, 0, now, duration);
      source.stop(now + duration);
    }
    if (duration === 0) this.voices = [];
  }
}
