import type { Position3 } from '../core/prototype3d-config';
import type {
  VerdantAudioConfig,
  VerdantPlacement,
  VerdantReturnConfig,
} from '../core/thorna-arena-config';

const TAU = 2 * Math.PI;
const LOOP_SECONDS = 5;
type Sound = 'water' | 'pump' | 'pour';

function makeLoop(context: AudioContext, kind: Sound, rateParameter: number) {
  const rate = context.sampleRate;
  const length = Math.round(rate * LOOP_SECONDS);
  const fade = Math.round(rate * 0.12);
  const samples = new Float32Array(length + fade);
  let seed = { water: 9813, pump: 1741, pour: 6719 }[kind];
  let low = 0;
  let mid = 0;
  let high = 0;
  const lowFade = 1 - Math.exp((-TAU * 210) / rate);
  const midFade = 1 - Math.exp((-TAU * 950) / rate);
  const highFade = 1 - Math.exp((-TAU * 4100) / rate);

  for (let i = 0; i < samples.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 0x80000000 - 1;
    low += (noise - low) * lowFade;
    mid += (noise - mid) * midFade;
    high += (noise - high) * highFade;
    const t = i / rate;
    if (kind === 'water') {
      const turbulence = 0.69 + 0.19 * Math.sin(TAU * 1.4 * t) + 0.12 * Math.sin(TAU * 3.2 * t);
      samples[i] = ((mid - low) * 1.36 + (high - mid) * 0.48) * turbulence;
    } else if (kind === 'pour') {
      const pulse = (t / rateParameter) % 1;
      const splash = Math.min(pulse * 19, 1) * Math.exp(-4.6 * pulse);
      const fizz = 0.74 + 0.26 * Math.sin(TAU * 6.4 * t + Math.sin(TAU * 1.6 * t));
      samples[i] = ((mid - low) * 1.38 + (high - mid) * 0.84 * fizz + low * 0.42) * (0.55 + splash);
    } else {
      const rotor = TAU * rateParameter * 4 * t;
      const motor =
        0.19 * Math.sin(TAU * 51 * t) +
        0.13 * Math.sin(TAU * 102 * t + 0.24 * Math.sin(rotor)) +
        0.055 * Math.sin(TAU * 204 * t);
      samples[i] = motor * (0.88 + 0.12 * Math.sin(rotor)) + 0.26 * (mid - low);
    }
  }

  const buffer = context.createBuffer(1, length, rate);
  const channel = buffer.getChannelData(0);
  channel.set(samples.subarray(0, length));
  // Blend the next samples of the generated tail into the start without padding the loop.
  for (let i = 0; i < fade; i++) {
    const mix = (1 - Math.cos((Math.PI * i) / fade)) / 2;
    channel[i] = samples[i + length]! * (1 - mix) + samples[i]! * mix;
  }
  return buffer;
}

export class VerdantAudio {
  private mix: { context: AudioContext; master: GainNode } | undefined;
  private suspendTimer: number | undefined;
  private unavailable = false;

  constructor(
    private readonly config: VerdantAudioConfig,
    private readonly placements: readonly VerdantPlacement[],
    private readonly yawDeg: number,
    private readonly rotorHz: number,
    private readonly returnFlow: VerdantReturnConfig | undefined,
  ) {}

  private createMix() {
    const context = new AudioContext();
    try {
      const master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      const yaw = (this.yawDeg * Math.PI) / 180;
      context.listener.forwardX.value = -Math.sin(yaw);
      context.listener.forwardZ.value = -Math.cos(yaw);

      const sourcesAt = (module: 'DrainChannel' | 'WaterPump', height: number) =>
        this.placements
          .filter((p) => p.module === module)
          .map((p) => ({ ...p, y: p.y + height * p.scale }));
      const layers = [
        {
          kind: 'water',
          sources: sourcesAt('DrainChannel', 0.18),
          volume: this.config.waterGain,
          parameter: 1,
        },
        {
          kind: 'pump',
          sources: sourcesAt('WaterPump', 0.91),
          volume: this.config.pumpGain,
          parameter: this.rotorHz,
        },
        {
          kind: 'pour',
          sources: this.returnFlow?.outlets.map(({ to }) => to) ?? [],
          volume: this.returnFlow?.tank?.pourGain ?? 0,
          parameter: this.returnFlow?.pulseIntervalSec ?? 1,
        },
      ] as const;
      for (const { kind, sources, volume, parameter } of layers) {
        if (sources.length === 0 || volume === 0) continue;
        const buffer = makeLoop(context, kind, parameter);
        for (const [i, prop] of sources.entries()) {
          const emitter = context.createPanner();
          emitter.panningModel = 'equalpower';
          emitter.distanceModel = 'inverse';
          emitter.refDistance = this.config.referenceDistance;
          emitter.positionX.value = prop.x;
          emitter.positionY.value = prop.y;
          emitter.positionZ.value = prop.z;
          const gain = context.createGain();
          gain.gain.value = volume;
          const source = context.createBufferSource();
          source.buffer = buffer;
          source.loop = true;
          source.connect(emitter).connect(gain).connect(master);
          source.start(0, (i * 1.37) % buffer.duration);
        }
      }
      return { context, master };
    } catch (error) {
      void context.close().catch(() => {});
      throw error;
    }
  }

  setPlaying(playing: boolean) {
    if (this.unavailable) return;
    window.clearTimeout(this.suspendTimer);
    if (playing && !this.mix) {
      // Create and resume Web Audio directly from the action that starts the fight.
      try {
        this.mix = this.createMix();
      } catch (error) {
        this.unavailable = true;
        console.warn('Đấu trường Verdant: trình duyệt không mở được âm thanh.', error);
      }
    }
    if (!this.mix) return;
    const { context, master } = this.mix;
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setTargetAtTime(playing ? 1 : 0, context.currentTime, 0.025);
    if (playing) {
      void context.resume().catch(() => {});
    } else {
      this.suspendTimer = window.setTimeout(() => {
        void context.suspend().catch(() => {});
      }, 120);
    }
  }

  listenAt(player: Position3) {
    const listener = this.mix?.context.listener;
    if (!listener) return;
    listener.positionX.value = player.x;
    listener.positionY.value = player.y + 1.05;
    listener.positionZ.value = player.z;
  }
}
