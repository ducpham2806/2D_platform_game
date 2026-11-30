import type { Position3 } from '../core/prototype3d-config';
import type {
  ThornaCombatAudio,
  VerdantAudioConfig,
  VerdantPlacement,
  VerdantReturnConfig,
  VerdantTone,
} from '../core/thorna-arena-config';

const TAU = 2 * Math.PI;
const LOOP_SECONDS = 5;
type Sound = 'water' | 'pump' | 'pour';
type CombatSound = 'shot' | 'hit' | 'attack' | 'status';

interface Ambience {
  config: VerdantAudioConfig;
  placements: readonly VerdantPlacement[];
  rotorHz: number;
  returnFlow: VerdantReturnConfig | undefined;
}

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

function makeTone(context: AudioContext, cue: VerdantTone) {
  const length = Math.max(2, Math.round(context.sampleRate * cue.durationSec));
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  const noiseFilter = 1 - Math.exp((-TAU * 2600) / context.sampleRate);
  let seed = 4729;
  let noise = 0;
  for (let i = 0; i < length; i++) {
    const progress = i / (length - 1);
    const t = i / context.sampleRate;
    // Integrate the linear frequency sweep so its waveform stays continuous.
    const phase = TAU * t * (cue.startHz + ((cue.endHz - cue.startHz) * progress) / 2);
    const level = progress < cue.peakAt ? progress / cue.peakAt : (1 - progress) / (1 - cue.peakAt);
    const envelope = Math.sin((Math.PI / 2) * level) ** 2;
    const tremolo = 0.625 + 0.375 * Math.cos(TAU * cue.tremoloHz * t);
    const tone = (1 - cue.overtone) * Math.sin(phase) + cue.overtone * Math.sin(3 * phase);
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    noise += (seed / 0x80000000 - 1 - noise) * noiseFilter;
    const signal = (1 - cue.noiseMix) * tone + cue.noiseMix * noise;
    samples[i] = cue.gain * envelope * tremolo * signal;
  }
  return buffer;
}

export class VerdantAudio {
  private mix: { context: AudioContext; master: GainNode; effects: GainNode } | undefined;
  private readonly toneBuffers = new WeakMap<VerdantTone, AudioBuffer>();
  private readonly effectSources = new Map<CombatSound, AudioBufferSourceNode>();
  private readonly effectVariant = { shot: 0, hit: 0 };
  private warningSource: AudioBufferSourceNode | undefined;
  private suspendTimer: number | undefined;
  private unavailable = false;

  constructor(
    private readonly yawDeg: number,
    private readonly ambience: Ambience | undefined,
    private readonly combat: ThornaCombatAudio | undefined,
  ) {}

  private createMix() {
    const context = new AudioContext();
    try {
      const master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      const effects = context.createGain();
      effects.connect(master);
      if (!this.ambience) return { context, master, effects };
      const { config, placements, rotorHz, returnFlow } = this.ambience;
      const yaw = (this.yawDeg * Math.PI) / 180;
      context.listener.forwardX.value = -Math.sin(yaw);
      context.listener.forwardZ.value = -Math.cos(yaw);

      const sourcesAt = (module: 'DrainChannel' | 'WaterPump', height: number) =>
        placements
          .filter((p) => p.module === module)
          .map((p) => ({ ...p, y: p.y + height * p.scale }));
      const layers = [
        {
          kind: 'water',
          sources: sourcesAt('DrainChannel', 0.18),
          volume: config.waterGain,
          parameter: 1,
        },
        {
          kind: 'pump',
          sources: sourcesAt('WaterPump', 0.91),
          volume: config.pumpGain,
          parameter: rotorHz,
        },
        {
          kind: 'pour',
          sources: returnFlow?.outlets.map(({ to }) => to) ?? [],
          volume: returnFlow?.tank?.pourGain ?? 0,
          parameter: returnFlow?.pulseIntervalSec ?? 1,
        },
      ] as const;
      for (const { kind, sources, volume, parameter } of layers) {
        if (sources.length === 0 || volume === 0) continue;
        const buffer = makeLoop(context, kind, parameter);
        for (const [i, prop] of sources.entries()) {
          const emitter = context.createPanner();
          emitter.panningModel = 'equalpower';
          emitter.distanceModel = 'inverse';
          emitter.refDistance = config.referenceDistance;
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
      return { context, master, effects };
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
      this.stopWarning();
      for (const source of this.effectSources.values()) source.stop();
      this.effectSources.clear();
      this.suspendTimer = window.setTimeout(() => {
        void context.suspend().catch(() => {});
      }, 120);
    }
  }

  private createToneSource(context: AudioContext, cue: VerdantTone) {
    let buffer = this.toneBuffers.get(cue);
    if (!buffer) {
      buffer = makeTone(context, cue);
      this.toneBuffers.set(cue, buffer);
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    return source;
  }

  private duckEffects(duck: boolean) {
    if (!this.mix || !this.combat) return;
    const { context, effects } = this.mix;
    effects.gain.setTargetAtTime(
      duck ? this.combat.gainDuringWarning : 1,
      context.currentTime,
      0.01,
    );
  }

  playWarning(cue: VerdantTone) {
    if (this.mix?.context.state !== 'running') return;
    this.stopWarning();
    const { context, master } = this.mix;
    const source = this.createToneSource(context, cue);
    source.connect(master);
    source.onended = () => {
      if (this.warningSource === source) {
        this.warningSource = undefined;
        this.duckEffects(false);
      }
      source.disconnect();
    };
    source.start();
    this.warningSource = source;
    this.duckEffects(true);
  }

  stopWarning() {
    if (!this.warningSource) return;
    this.warningSource.stop();
    this.warningSource = undefined;
    this.duckEffects(false);
  }

  playEffect(kind: 'shot' | 'hit') {
    if (!this.combat) return;
    const cue = this.combat[kind];
    const variant = this.effectVariant[kind];
    if (this.playCombatTone(kind, cue, cue.pitchCents[variant]!)) {
      this.effectVariant[kind] = (variant + 1) % cue.pitchCents.length;
    }
  }

  playAttack(cue: VerdantTone) {
    this.playCombatTone('attack', cue, 0);
  }

  playStatus(cue: VerdantTone) {
    this.playCombatTone('status', cue, 0);
  }

  private playCombatTone(kind: CombatSound, cue: VerdantTone, detune: number) {
    if (this.mix?.context.state !== 'running') return false;
    const { context, effects } = this.mix;
    const source = this.createToneSource(context, cue);
    source.detune.value = detune;
    source.connect(effects);
    source.onended = () => {
      if (this.effectSources.get(kind) === source) this.effectSources.delete(kind);
      source.disconnect();
    };
    this.effectSources.get(kind)?.stop();
    source.start();
    this.effectSources.set(kind, source);
    return true;
  }

  listenAt(player: Position3) {
    const listener = this.mix?.context.listener;
    if (!listener) return;
    listener.positionX.value = player.x;
    listener.positionY.value = player.y + 1.05;
    listener.positionZ.value = player.z;
  }
}
