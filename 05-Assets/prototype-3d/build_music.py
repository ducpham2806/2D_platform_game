"""Render the original Cyber Vanguard room score to loopable AAC stems on macOS."""

import json
from array import array
from math import cos, exp, pi, sin, tau
from pathlib import Path
from random import Random
from subprocess import run
from tempfile import TemporaryDirectory
import wave


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "game/public/assets/audio"
RATE = 32000
CHORDS = (
    (40, (52, 55, 59, 62)),
    (36, (52, 55, 59, 60)),
    (43, (50, 55, 57, 59)),
    (38, (50, 54, 57, 64)),
)


class Stem:
    def __init__(self, track, channels):
        self.beat_sec = 60 / track["bpm"]
        self.bars = track["bars"]
        self.frames = round(self.bars * 4 * self.beat_sec * RATE)
        self.channels = [array("f", [0.0]) * self.frames for _ in range(channels)]
        self.noise = Random(6137)

    def mix(self, beat, duration, volume, pan, oscillator, attack=0.012):
        start = round(beat * self.beat_sec * RATE)
        count = round(duration * self.beat_sec * RATE)
        scales = (volume,)
        if len(self.channels) == 2:
            angle = (pan + 1) * pi / 4
            scales = (volume * cos(angle), volume * sin(angle))
        for offset in range(count):
            t = offset / RATE
            fade = min(1.0, t / attack, (count - 1 - offset) / (0.045 * RATE))
            sample = oscillator(t) * fade
            frame = (start + offset) % self.frames
            for channel, scale in zip(self.channels, scales):
                channel[frame] += scale * sample

    def note(self, beat, duration, midi, volume, voice, pan=0):
        frequency = 440 * 2 ** ((midi - 69) / 12)
        harmonic, decay, attack = {
            "pad": (0.22, 0.3, 0.14),
            "bass": (0.35, 2.0, 0.012),
            "pluck": (0.42, 4.5, 0.009),
            "lead": (0.29, 2.4, 0.028),
        }[voice]

        def oscillator(t):
            phase = tau * frequency * t
            drift = 0.12 * sin(tau * 4.5 * t) if voice in ("pad", "lead") else 0
            signal = sin(phase + drift) + harmonic * sin(2 * phase) + 0.13 * sin(3 * phase)
            return signal * exp(-decay * t) / (1.13 + harmonic)

        self.mix(beat, duration, volume, pan, oscillator, attack)

    def drum(self, beat, kind, volume, pan=0):
        if kind == "kick":
            def kick(t):
                phase = tau * (43 * t + 72 * (1 - exp(-22 * t)) / 22)
                return sin(phase) * exp(-13 * t)

            self.mix(beat, 0.48, volume, pan, kick, 0.004)
            return

        last = 0.0
        decay, duration = (17, 0.43) if kind == "snare" else (45, 0.19)

        def noise(t):
            nonlocal last
            value = self.noise.uniform(-1, 1)
            last += 0.30 * (value - last)
            return ((value - last) * 0.78 + 0.22 * sin(tau * 178 * t)) * exp(-decay * t)

        self.mix(beat, duration, volume, pan, noise, 0.003)

    def export(self, path, file):
        pcm = array("h")
        for frame in zip(*self.channels):
            pcm.extend(round(max(-1, min(1, value)) * 32767) for value in frame)
        with wave.open(str(path), "wb") as wav:
            wav.setparams((len(self.channels), 2, RATE, self.frames, "NONE", ""))
            wav.writeframes(pcm.tobytes())
        bit_rate = "64000" if len(self.channels) == 2 else "40000"
        run(
            ["afconvert", "-f", "m4af", "-d", "aac", "-b", bit_rate, str(path), str(OUT / file)],
            check=True,
        )


def prologue(track):
    base = Stem(track, 2)
    melody = ((67, 64, 62), (67, 71, 64), (69, 67, 62), (66, 64, 62))
    for bar in range(base.bars):
        beat = bar * 4
        root, chord = CHORDS[bar % len(CHORDS)]
        for index, note in enumerate(chord):
            base.note(beat, 3.92, note, 0.066, "pad", (index - 1.5) * 0.35)
        for offset in (0, 2.5):
            base.note(beat + offset, 1.02, root, 0.16, "bass", -0.1)
        for index, note in enumerate(melody[bar % len(melody)]):
            base.note(beat + 0.75 + index * 0.8, 0.75, note + (12 if bar % 8 == 6 else 0),
                      0.123, "pluck", (index - 1) * 0.5)
        if bar % 4 in (1, 3):
            base.drum(beat + 3.5, "hat", 0.045, 0.4)
    return (base,)


def verdant(track):
    base, drive, peak = (Stem(track, channels) for channels in (2, 1, 1))
    motif = ((64, 67, 71, 69), (64, 67, 72, 71), (67, 69, 74, 71), (66, 69, 76, 74))
    for bar in range(base.bars):
        beat = 4 * bar
        root, chord = CHORDS[bar % len(CHORDS)]
        for index, pitch in enumerate(chord):
            base.note(beat, 3.94, pitch, 0.041, "pad", (index - 1.5) * 0.37)
        for offset, pitch in zip((0, 0.75, 1.5, 2, 2.75, 3.5), (root, root, root + 12, root, root, root + 7)):
            base.note(beat + offset, 0.41, pitch, 0.22, "bass")
        for index, pitch in enumerate(motif[bar % len(motif)]):
            base.note(beat + (0, 1.25, 2, 3.25)[index], 0.56, pitch, 0.11, "pluck",
                      (0.34 if index % 2 == 0 else -0.34))
        for offset in (0, 2, 3.5):
            base.drum(beat + offset, "kick", 0.22)
        for offset in (1, 3):
            base.drum(beat + offset, "snare", 0.105, 0.18)

        arp = (0, 2, 1, 3, 0, 2, 3, 1)
        if bar % 8 >= 4:
            arp = (2, 1, 3, 0, 2, 3, 0, 1)
        for step, index in enumerate(arp):
            offset = step * 0.5 + 0.25
            drive.note(beat + offset, 0.23, chord[index] + 12, 0.19, "pluck")
            drive.drum(beat + offset, "hat", 0.13 if step % 2 == 0 else 0.085)
        drive.drum(beat + 2.75, "kick", 0.18)

        climb = (12, 12, 7, 12) if bar % 4 != 3 else (12, 19, 12, 7)
        for index, (offset, length) in enumerate(((0.5, 0.4), (1, 0.71), (2.25, 0.4), (3, 0.68))):
            pitch = motif[bar % len(motif)][index] + climb[index]
            peak.note(beat + offset, length, pitch, 0.23, "lead")
            peak.drum(beat + offset + 0.25, "hat", 0.12)
    return base, drive, peak


def main():
    config = json.loads((ROOT / "03-Data/audio.json").read_text())["music"]
    OUT.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix="cv-room-score-") as directory:
        for key, arrange in (("prologue", prologue), ("boss", verdant)):
            track = config[key]
            stems = arrange(track)
            if len(stems) != len(track["stems"]):
                raise ValueError(f"{key}: stem count differs from audio.json")
            for stem, spec in zip(stems, track["stems"]):
                stem.export(Path(directory) / "source.wav", spec["file"])
                print(spec["file"])


if __name__ == "__main__":
    main()
