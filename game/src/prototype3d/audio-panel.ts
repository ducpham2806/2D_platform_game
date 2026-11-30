import {
  parseAudioSettings,
  type AudioConfig,
  type AudioSettings,
  type SampleBus,
  type VerdantTone,
} from '../core/audio-config';
import type { VerdantAudio } from './verdant-audio';

const STORAGE_KEY = 'cv.audio';

export function loadAudioSettings(config: AudioConfig) {
  try {
    return parseAudioSettings(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'), config);
  } catch {
    return { ...config.defaults };
  }
}

export function bindAudioPanel(
  config: AudioConfig,
  initialSettings: AudioSettings,
  audio: VerdantAudio,
  samples: Record<'sfx' | 'alert', VerdantTone | undefined>,
) {
  const dialog = document.querySelector<HTMLDialogElement>('#audio-dialog')!;
  const open = document.querySelector<HTMLButtonElement>('#audio-open')!;
  const quick = document.querySelector<HTMLButtonElement>('#audio-quick')!;
  const mute = document.querySelector<HTMLInputElement>('#audio-muted')!;
  const storageStatus = document.querySelector<HTMLElement>('#audio-storage-status')!;
  const sampleCues = { ...samples, ui: config.uiConfirm };
  let settings = initialSettings;

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      storageStatus.hidden = true;
    } catch {
      storageStatus.hidden = false;
    }
  }

  function showMuteState() {
    mute.checked = settings.muted;
    quick.setAttribute('aria-pressed', String(settings.muted));
    quick.textContent = settings.muted ? 'Âm thanh: Tắt' : 'Âm thanh: Bật';
  }

  function setMuted(muted: boolean) {
    settings = { ...settings, muted };
    audio.setSettings(settings);
    showMuteState();
    save();
  }

  for (const slider of dialog.querySelectorAll<HTMLInputElement>('input[data-audio-bus]')) {
    const bus = slider.dataset.audioBus as 'master' | 'music' | SampleBus;
    const readout = dialog.querySelector<HTMLOutputElement>(`output[for="${slider.id}"]`)!;
    slider.max = String(config.sliderSteps);
    slider.value = readout.value = String(Math.round(settings[bus] * config.sliderSteps));
    slider.addEventListener('input', () => {
      readout.value = slider.value;
      settings = { ...settings, [bus]: slider.valueAsNumber / config.sliderSteps };
      audio.setSettings(settings);
    });
    slider.addEventListener('change', () => {
      save();
      if (bus !== 'master' && bus !== 'music') audio.playPreview(bus, sampleCues[bus]);
    });
  }

  showMuteState();
  mute.addEventListener('change', () => setMuted(mute.checked));
  quick.addEventListener('click', () => setMuted(!settings.muted));
  open.addEventListener('click', () => {
    dialog.showModal();
    audio.playPreview('ui');
  });
  dialog.addEventListener('close', () => audio.stopPreview());
}
