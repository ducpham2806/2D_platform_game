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
  const quickState = document.querySelector<HTMLElement>('#audio-quick-state')!;
  const mute = document.querySelector<HTMLInputElement>('#audio-muted')!;
  const storageStatus = document.querySelector<HTMLElement>('#audio-storage-status')!;
  const levelFeedback = document.querySelector<HTMLElement>('#audio-level-feedback')!;
  const sampleCues = { ...samples, ui: config.uiConfirm };
  let settings = initialSettings;
  let lastSaveAttempt = settings;

  function save() {
    // Do not retry a blocked write on another close unless a value was edited again.
    lastSaveAttempt = settings;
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
    quickState.textContent = settings.muted ? ' · Có' : ' · Không';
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
    const row = slider.closest('.audio-level')!;
    const decrease = row.querySelector<HTMLButtonElement>('[data-audio-step="-1"]')!;
    const increase = row.querySelector<HTMLButtonElement>('[data-audio-step="1"]')!;
    const label = slider.labels![0]!.textContent!;
    slider.max = String(config.sliderSteps);

    function showLevel(level: number) {
      slider.value = String(level);
      readout.value = `${level} / ${config.sliderSteps}`;
      slider.setAttribute('aria-valuetext', `${level} trên ${config.sliderSteps}`);
      // Keep boundary buttons focusable so reaching 0/max does not discard focus.
      decrease.setAttribute('aria-disabled', String(level === 0));
      increase.setAttribute('aria-disabled', String(level === config.sliderSteps));
    }

    function applyLevel(level: number) {
      showLevel(level);
      settings = { ...settings, [bus]: level / config.sliderSteps };
      audio.setSettings(settings);
    }

    function commitLevel() {
      save();
      if (bus !== 'master' && bus !== 'music') audio.playPreview(bus, sampleCues[bus]);
    }

    showLevel(Math.round(settings[bus] * config.sliderSteps));
    slider.addEventListener('input', () => applyLevel(slider.valueAsNumber));
    slider.addEventListener('change', commitLevel);
    for (const button of [decrease, increase]) {
      button.addEventListener('click', () => {
        const current = slider.valueAsNumber;
        const next = Math.max(
          0,
          Math.min(config.sliderSteps, current + Number(button.dataset.audioStep)),
        );
        if (next === current) return;
        applyLevel(next);
        levelFeedback.textContent = `${label}: ${next} trên ${config.sliderSteps}`;
        commitLevel();
      });
    }
  }

  showMuteState();
  mute.addEventListener('change', () => setMuted(mute.checked));
  quick.addEventListener('click', () => setMuted(!settings.muted));
  open.addEventListener('click', () => {
    dialog.showModal();
    audio.playPreview('ui');
  });
  dialog.addEventListener('close', () => {
    // Dismissing mid-gesture may leave only the already applied input, without change.
    if (
      Object.entries(settings).some(
        ([key, value]) => value !== lastSaveAttempt[key as keyof AudioSettings],
      )
    )
      save();
    audio.stopPreview();
  });
}
