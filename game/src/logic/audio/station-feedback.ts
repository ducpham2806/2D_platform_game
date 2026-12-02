import type { StationSound } from '../../core/audio-config';
import type { PrototypeRoom } from '../prototype3d/room';

/** Read-only simulation facts. No input or animation priority decides whether a cue happened. */
export interface StationFeedbackState {
  grounded: boolean;
  velocityY: number;
  dashLeft: number;
  respawnLeft: number;
  shots: number;
  falls: number;
  relayPowered: boolean;
  checkpoint: number;
  finished: boolean;
}

export function stationFeedbackState(room: PrototypeRoom): StationFeedbackState {
  return {
    grounded: room.grounded,
    velocityY: room.velocity.y,
    dashLeft: room.dashLeft,
    respawnLeft: room.respawnLeft,
    shots: room.shots,
    falls: room.falls,
    relayPowered: room.relayPowered,
    checkpoint: room.checkpoint,
    finished: room.finished,
  };
}

export function stationFeedback(
  before: StationFeedbackState,
  after: StationFeedbackState,
  landMinSpeed: number,
): StationSound[] {
  if (before.finished) return [];
  if (after.falls > before.falls) return ['fall'];
  if (before.respawnLeft > 0) return after.respawnLeft <= 0 ? ['respawn'] : [];
  const cues: StationSound[] = [];
  if (!after.grounded && before.velocityY <= 0 && after.velocityY > 0) cues.push('jump');
  if (after.dashLeft > before.dashLeft) cues.push('dash');
  if (!before.grounded && after.grounded && -before.velocityY >= landMinSpeed) cues.push('land');
  if (after.shots > before.shots) cues.push('shot');
  if (!before.relayPowered && after.relayPowered) cues.push('relay');
  if (after.checkpoint > before.checkpoint) cues.push('checkpoint');
  if (!before.finished && after.finished) cues.push('finish');
  return cues;
}
