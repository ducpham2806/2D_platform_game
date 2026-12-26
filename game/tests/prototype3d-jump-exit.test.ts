import { describe, expect, it } from 'vitest';
import { parsePrototype3d } from '@/core/prototype3d-config';
import { PrototypeRoom, STILL_3D } from '@/logic/prototype3d/room';
import roomData from '../../03-Data/prototype3d.json';

const config = parsePrototype3d(roomData);

describe('Chuyển clip khi Kai đang nhảy trong phòng thử 3D', () => {
  it.each([
    { command: 'thả phím', input: {}, clip: 'Jump' },
    { command: 'chạy', input: { x: 1 }, clip: 'Jump' },
    { command: 'bắn', input: { shoot: true }, clip: 'Shoot' },
    { command: 'lướt', input: { dash: true }, clip: 'Dash' },
    { command: 'bắn và lướt', input: { shoot: true, dash: true }, clip: 'Dash' },
  ])('sau 1–5 bước Jump, $command chọn $clip', ({ input, clip }) => {
    for (let cut = 1; cut <= 5; cut++) {
      const room = new PrototypeRoom(config);
      for (let i = 0; i < cut; i++) {
        room.step({ ...STILL_3D, jump: i === 0 });
        expect(room.clip).toBe('Jump');
      }
      const command = { ...STILL_3D, ...input };
      room.step(command);
      expect(room.grounded).toBe(false);
      expect(room.clip, `sau ${cut} bước Jump`).toBe(clip);
      expect(room.shots).toBe(command.shoot ? 1 : 0);
    }
  });

  it('nhảy thẳng đứng qua Fall và Land trước khi về Idle', () => {
    const room = new PrototypeRoom(config);
    const clips: string[] = [];
    const timeout = (2 * config.jumpSpeed) / config.gravity + 1;
    for (let i = 0; i * config.stepSec < timeout; i++) {
      room.step({ ...STILL_3D, jump: i === 0 });
      if (room.clip !== clips.at(-1)) clips.push(room.clip);
      if (room.clip === 'Idle') break;
    }
    expect(clips).toEqual(['Jump', 'Fall', 'Land', 'Idle']);
    expect(room.grounded).toBe(true);
    expect(room.falls).toBe(0);
  });
});
