import { describe, expect, it } from 'vitest';
import { parsePrototype3d } from '@/core/prototype3d-config';
import { PrototypeRoom, STILL_3D, type RoomInput } from '@/logic/prototype3d/room';
import {
  stationFeedback,
  stationFeedbackState,
  type StationFeedbackState,
} from '@/logic/audio/station-feedback';
import data from '../../03-Data/prototype3d.json';
const config = parsePrototype3d(data);
const step = (room: PrototypeRoom, input: RoomInput = STILL_3D) => {
  const before = stationFeedbackState(room);
  room.step(input);
  return stationFeedback(before, stationFeedbackState(room), 6);
};
const base: StationFeedbackState = {
  grounded: true,
  velocityY: 0,
  dashLeft: 0,
  respawnLeft: 0,
  shots: 0,
  falls: 0,
  relayPowered: false,
  checkpoint: -1,
  finished: false,
};
describe('Sự kiện âm Trạm phản lực từ mô phỏng thật', () => {
  it('nhảy và bắn cùng bước vẫn phát cả hai cue khi clip Shoot che clip Jump', () => {
    const room = new PrototypeRoom(config);
    expect(step(room, { ...STILL_3D, jump: true, shoot: true })).toEqual(['jump', 'shot']);
    expect(room.clip).toBe('Shoot');
    expect(step(room, { ...STILL_3D, jump: true, shoot: true })).toEqual([]);
  });
  it('không phát lại lướt bị cooldown từ chối; hết cooldown được phát lượt mới', () => {
    const room = new PrototypeRoom(config);
    expect(step(room, { ...STILL_3D, dash: true })).toContain('dash');
    expect(step(room, { ...STILL_3D, dash: true })).not.toContain('dash');
    let nextDash = false;
    for (let i = 0; i < Math.ceil(config.dashCooldownSec / config.stepSec) + 2; i++) {
      if (step(room, { ...STILL_3D, dash: true }).includes('dash')) nextDash = true;
    }
    expect(nextDash).toBe(true);
  });
  it('đáp chỉ có tiếng khi đạt ngưỡng tốc độ rơi', () => {
    const falling = { ...base, grounded: false, velocityY: -5.99 };
    expect(stationFeedback(falling, base, 6)).toEqual([]);
    expect(stationFeedback({ ...falling, velocityY: -6 }, base, 6)).toEqual(['land']);
    const room = new PrototypeRoom(config);
    expect(step(room, { ...STILL_3D, jump: true })).toContain('jump');
    let land = false;
    for (let i = 0; i < 180 && !land; i++) land = step(room).includes('land');
    expect(land).toBe(true);
  });
  it('nhảy coyote được nhận vẫn có cue khi trạng thái trước đã trên không', () => {
    expect(
      stationFeedback(
        { ...base, grounded: false, velocityY: -0.5 },
        { ...base, grounded: false, velocityY: config.jumpSpeed },
        6,
      ),
    ).toEqual(['jump']);
  });
  it('relay, checkpoint và kết thúc chỉ phát ở bước nhận thay đổi', () => {
    const relay = { ...base, relayPowered: true };
    expect(stationFeedback(base, relay, 6)).toEqual(['relay']);
    expect(stationFeedback(relay, relay, 6)).toEqual([]);
    const checkpoint = { ...relay, checkpoint: 0 };
    expect(stationFeedback(relay, checkpoint, 6)).toEqual(['checkpoint']);
    const finished = { ...checkpoint, finished: true };
    expect(stationFeedback(checkpoint, finished, 6)).toEqual(['finish']);
    expect(stationFeedback(finished, finished, 6)).toEqual([]);
  });
  it('rơi và hồi sinh không bị nhầm là đáp/nhảy hay nhận lại checkpoint', () => {
    const room = new PrototypeRoom(config);
    room.position.y = config.fallY - 1;
    expect(step(room)).toEqual(['fall']);
    expect(step(room)).toEqual([]);
    let respawned = false;
    for (let i = 0; i < Math.ceil(config.respawnSec / config.stepSec) + 2; i++) {
      if (step(room).includes('respawn')) respawned = true;
    }
    expect(respawned).toBe(true);
    expect(room.falls).toBe(1);
    expect(step(room)).toEqual([]);
    expect(stationFeedbackState(new PrototypeRoom(config))).toEqual(base);
  });
});
