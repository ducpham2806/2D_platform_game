import type {
  AudioConfig,
  AudioSettings,
  SampleBus,
  StationSound,
  VerdantTone,
} from '../core/audio-config';
import type { Position3 } from '../core/prototype3d-config';
import type {
  ThornaCombatAudio,
  VerdantAudioConfig,
  VerdantPlacement,
  VerdantReturnConfig,
} from '../core/thorna-arena-config';
import type { RoomMusic } from './room-music';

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
  private mix: ReturnType<VerdantAudio['createMix']> | undefined;
  private readonly toneBuffers = new WeakMap<VerdantTone, AudioBuffer>();
  private readonly effectSources = new Map<CombatSound, AudioBufferSourceNode>();
  private readonly effectVariant = { shot: 0, hit: 0 };
  private readonly stationSources = new Map<StationSound, AudioBufferSourceNode>();
  private readonly stationVariants = new Map<StationSound, number>();
  private warningSource: AudioBufferSourceNode | undefined;
  private preview: { bus: SampleBus; source: AudioBufferSourceNode } | undefined;
  private roomState: 'playing' | 'paused' | 'idle' = 'idle';
  private backgrounded = false;
  private musicEnded = false;
  private suspendTimer: number | undefined;
  private unavailable = false;

  constructor(
    private readonly audioConfig: AudioConfig,
    private settings: AudioSettings,
    private readonly yawDeg: number,
    private readonly ambience: Ambience | undefined,
    private readonly combat: ThornaCombatAudio | undefined,
    private readonly music: RoomMusic | undefined,
  ) {}

  private level(bus: 'master' | 'music' | SampleBus) {
    return this.settings[bus] ** this.audioConfig.sliderCurve;
  }

  private get masterLevel() {
    return this.settings.muted ? 0 : this.level('master');
  }

  private createMix() {
    const context = new AudioContext();
    try {
      const master = context.createGain();
      master.gain.value = this.masterLevel;
      master.connect(context.destination);
      const gameplay = context.createGain();
      gameplay.gain.value = 0;
      gameplay.connect(master);
      const sfx = context.createGain();
      sfx.gain.value = this.level('sfx');
      sfx.connect(gameplay);
      const alert = context.createGain();
      alert.gain.value = this.level('alert');
      alert.connect(gameplay);
      const effects = context.createGain();
      effects.connect(sfx);
      const ui = context.createGain();
      ui.gain.value = this.level('ui');
      ui.connect(master);
      const preview = context.createGain();
      preview.connect(master);
      const music = context.createGain();
      music.gain.value = this.level('music');
      music.connect(master);
      const musicBed = context.createGain();
      musicBed.connect(music);
      const mix = { context, master, gameplay, effects, sfx, alert, ui, preview, music, musicBed };
      if (!this.ambience) return mix;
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
          source.connect(emitter).connect(gain).connect(sfx);
          source.start(0, (i * 1.37) % buffer.duration);
        }
      }
      return mix;
    } catch (error) {
      void context.close().catch(() => {});
      throw error;
    }
  }

  private openMix() {
    if (!this.mix && !this.unavailable) {
      try {
        this.mix = this.createMix();
      } catch (error) {
        this.unavailable = true;
        console.warn('Phòng thử 3D: trình duyệt không mở được âm thanh.', error);
      }
    }
    return this.mix;
  }

  private suspendIfIdle() {
    window.clearTimeout(this.suspendTimer);
    const context = this.mix?.context;
    const pausedMusic = this.roomState === 'paused' && this.music?.active;
    if (
      context &&
      this.roomState !== 'playing' &&
      !pausedMusic &&
      !this.preview &&
      !this.stationSources.has('finish')
    ) {
      this.suspendTimer = window.setTimeout(() => {
        void context.suspend().catch(() => {});
      }, 120);
    }
  }

  setRoomState(state: 'playing' | 'paused' | 'idle') {
    const playing = state === 'playing';
    this.roomState = state;
    if (playing) this.backgrounded = false;
    if (state === 'idle') this.music?.stop();
    this.stopPreview();
    const mix = playing ? this.openMix() : this.mix;
    if (!mix) return;
    const { context, gameplay } = mix;
    gameplay.gain.cancelScheduledValues(context.currentTime);
    gameplay.gain.setTargetAtTime(playing ? 1 : 0, context.currentTime, 0.025);
    if (playing) {
      void context.resume().catch(() => {});
      if (!this.musicEnded) {
        this.music?.play(
          context,
          mix.musicBed,
          () => this.roomState === 'playing' && !this.backgrounded && !this.musicEnded,
        );
      }
    } else {
      this.stopWarning();
      for (const source of this.effectSources.values()) source.stop();
      this.effectSources.clear();
      for (const id of this.stationSources.keys()) {
        // The result cue is UI audio: it is allowed to finish after the gameplay gate closes.
        if (state !== 'idle' || id !== 'finish') this.stopStation(id);
      }
    }
    this.applyMusicMix();
  }

  suspendInBackground() {
    this.backgrounded = true;
    for (const id of this.stationSources.keys()) this.stopStation(id);
    this.stopPreview();
    void this.mix?.context.suspend().catch(() => {});
  }

  resetMusic() {
    for (const id of this.stationSources.keys()) this.stopStation(id);
    this.stationVariants.clear();
    this.music?.stop();
    this.music?.setPhase(1, false);
    this.musicEnded = false;
  }

  fadeMusicOnResult() {
    this.musicEnded = true;
    this.music?.stop(this.audioConfig.music?.outcomeFadeSec);
  }

  setBossMusic(phase: number, stunned: boolean) {
    if (!this.musicEnded) this.music?.setPhase(phase, stunned);
  }

  private applyMusicMix() {
    if (!this.mix || !this.audioConfig.music) return;
    const { pauseGain, warningGain } = this.audioConfig.music;
    const level = Math.min(
      this.roomState === 'paused' ? pauseGain : 1,
      this.warningSource ? warningGain : 1,
    );
    this.mix.musicBed.gain.setTargetAtTime(level, this.mix.context.currentTime, 0.035);
  }

  setSettings(settings: AudioSettings) {
    this.settings = settings;
    if (!this.mix) return;
    const { context, master, sfx, alert, ui, preview, music } = this.mix;
    master.gain.setTargetAtTime(this.masterLevel, context.currentTime, 0.025);
    sfx.gain.setTargetAtTime(this.level('sfx'), context.currentTime, 0.025);
    alert.gain.setTargetAtTime(this.level('alert'), context.currentTime, 0.025);
    ui.gain.setTargetAtTime(this.level('ui'), context.currentTime, 0.025);
    for (const id of this.stationSources.keys()) {
      const bus = this.audioConfig.station?.cues[id].bus;
      if (this.masterLevel === 0 || (bus && this.level(bus) === 0)) this.stopStation(id);
    }
    music.gain.setTargetAtTime(this.level('music'), context.currentTime, 0.025);
    if (!this.preview) return;
    if (this.masterLevel === 0 || this.level(this.preview.bus) === 0) this.stopPreview();
    else preview.gain.setTargetAtTime(this.level(this.preview.bus), context.currentTime, 0.025);
  }

  playPreview(bus: SampleBus, cue = this.audioConfig.uiConfirm) {
    this.stopPreview();
    if (this.roomState === 'playing' || this.masterLevel === 0 || this.level(bus) === 0) return;
    const mix = this.openMix();
    if (!mix) return;
    this.backgrounded = false;
    window.clearTimeout(this.suspendTimer);
    const { context, gameplay, preview } = mix;
    gameplay.gain.cancelScheduledValues(context.currentTime);
    gameplay.gain.setValueAtTime(0, context.currentTime);
    preview.gain.cancelScheduledValues(context.currentTime);
    preview.gain.setValueAtTime(this.level(bus), context.currentTime);
    const source = this.createToneSource(context, cue);
    source.connect(preview);
    source.onended = () => {
      source.disconnect();
      if (this.preview?.source !== source) return;
      this.preview = undefined;
      this.suspendIfIdle();
    };
    source.start();
    this.preview = { bus, source };
    void context.resume().catch(() => {
      if (this.preview?.source === source) this.stopPreview();
    });
  }

  stopPreview() {
    this.preview?.source.stop();
    this.preview = undefined;
    this.suspendIfIdle();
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
    this.applyMusicMix();
    if (!this.mix || !this.combat) return;
    const { context, effects } = this.mix;
    effects.gain.setTargetAtTime(
      duck ? this.combat.gainDuringWarning : 1,
      context.currentTime,
      0.01,
    );
  }

  playWarning(cue: VerdantTone) {
    this.stopWarning();
    if (
      this.mix?.context.state !== 'running' ||
      this.masterLevel === 0 ||
      this.level('alert') === 0
    )
      return;
    const { context, alert } = this.mix;
    const source = this.createToneSource(context, cue);
    source.connect(alert);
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

  private stopStation(id: StationSound) {
    const source = this.stationSources.get(id);
    if (!source) return;
    this.stationSources.delete(id);
    source.stop();
    source.disconnect();
  }

  playStation(id: StationSound) {
    const cue = this.audioConfig.station?.cues[id];
    if (
      !cue ||
      this.roomState !== 'playing' ||
      this.backgrounded ||
      this.mix?.context.state !== 'running' ||
      this.masterLevel === 0 ||
      this.level(cue.bus) === 0
    )
      return false;
    const { context, effects, ui } = this.mix;
    const source = this.createToneSource(context, cue);
    const variant = this.stationVariants.get(id) ?? 0;
    source.detune.value = cue.pitchCents[variant]!;
    source.connect(cue.bus === 'ui' ? ui : effects);
    this.stopStation(id);
    source.onended = () => {
      if (this.stationSources.get(id) === source) this.stationSources.delete(id);
      source.disconnect();
      this.suspendIfIdle();
    };
    this.stationSources.set(id, source);
    source.start();
    this.stationVariants.set(id, (variant + 1) % cue.pitchCents.length);
    return true;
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

  playStatus(cue: VerdantTone, bus: 'sfx' | 'alert') {
    this.playCombatTone('status', cue, 0, bus);
  }

  private playCombatTone(
    kind: CombatSound,
    cue: VerdantTone,
    detune: number,
    bus: 'sfx' | 'alert' = 'sfx',
  ) {
    if (this.mix?.context.state !== 'running' || this.masterLevel === 0 || this.level(bus) === 0)
      return false;
    const { context, effects, alert } = this.mix;
    const source = this.createToneSource(context, cue);
    source.detune.value = detune;
    source.connect(bus === 'alert' ? alert : effects);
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
