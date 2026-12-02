# ST-12-03a · Audio Worker handoff

Baseline `e46b92b`; branch `codex/owr-station-audio-route-20261202`. Engine Three.js r170, Node 24.22.3. No model/art, physics, boss attack, dependency, package or CI edits.

## Implemented contract

- Added nine temporary synthesized station cues: jump, dash, meaningful land, shot, relay, checkpoint, fall, respawn, finish. Tone timing/gain/frequencies/noise, pitch variants and minimum landing speed are read from `03-Data/audio.json` and validated by `parseAudioConfig`.
- The pure station-feedback classifier reads semantic before/after facts every accepted fixed step of the station branch. It does not read raw button presses or animation priority. A jump+shot produces both cues even when the `Shoot` clip hides the jump animation; cooldown-rejected input does not replay an action cue.
- Land requires an airborne→grounded transition at or above configured falling speed. Falling/respawning are separate transitions and never mistaken for landing or checkpoint gain. Relay/checkpoint/finish cues occur only on their changed-state step.
- Action cues route through SFX; relay/checkpoint/finish use UI. Master, SFX, UI and mute all apply. Each cue id owns at most one source; pitch variants cycle only after successful playback and reset on retry.
- Finish is a deliberate UI result tail outside the gameplay gate. It survives the immediate `finished→idle` transition; idle suspension waits for its natural end. Retry, hidden-tab suspension, mute or UI=0 stop it. Pause stops other station sources; resume does not replay the old event.
- Boss trigger and combat sound methods remain unchanged. The station-only hook is in the non-arena fixed-step branch. No `PrototypeRoom`, `ThornaRoom`, player physics or scene layout edits.

## Checks run by Worker

**PASS 18/18** scoped Vitest tests: six semantic classifier tests using real room simulation/transition facts, seven WebAudio mixer/lifecycle tests, five config tests (four existing, one station validator test).

```sh
cd game
npm test -- tests/station-feedback.test.ts tests/station-audio.test.ts tests/audio-config.test.ts
npm run typecheck
npm exec -- eslint src/core/audio-config.ts src/logic/audio/station-feedback.ts src/prototype3d/main.ts src/prototype3d/verdant-audio.ts tests/station-feedback.test.ts tests/station-audio.test.ts tests/audio-config.test.ts
```

TypeScript and scoped ESLint **PASS**. Modified TypeScript/JSON were formatted with installed Prettier. The lifecycle tests use a small fake WebAudio graph, not a browser or a listening assessment.

## Handoff to Orchestrator / independent Reviewer

Run full game checks/build and browser smoke/route on the integrated tree. Capture actual browser source events and/or audio for jump/dash/land/shot/relay/checkpoint/fall/respawn/finish; verify result cue is not cut by results screen, pause/retry/background/mute controls, and normal Thorna cues remain working. Keep the correct Kai model task **BLOCKED**; this sound work does not approve the old prototype model.

**NOT VERIFIED by Worker:** actual browser audio playback, perceived sound quality, mobile hardware, LUFS/true-peak of a representative game session, G1 or all approximately 70 MVP cues. Numeric tests do not substitute for these checks. No outside sound asset/provider was used; tones use the project's existing deterministic WebAudio synthesis.
