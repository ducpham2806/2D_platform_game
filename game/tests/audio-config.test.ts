import { describe, expect, it } from 'vitest';
import { parseAudioConfig, parseAudioSettings } from '@/core/audio-config';
import data from '../../03-Data/audio.json';

const config = parseAudioConfig(data);

describe('Cài đặt âm thanh 3D', () => {
  it('nạp 11 nấc âm lượng và lấy mặc định khi bản lưu thiếu hoặc chưa hỗ trợ', () => {
    expect(config.sliderSteps).toBe(10);
    expect(parseAudioSettings(null, config)).toEqual(config.defaults);
    expect(parseAudioSettings({ version: 2, muted: true, master: 0 }, config)).toEqual(
      config.defaults,
    );
  });

  it('giữ từng trường hợp lệ và khôi phục riêng từng mức sai', () => {
    expect(
      parseAudioSettings(
        { version: 1, master: 0, sfx: 0.34, alert: -0.1, ui: 0.3, music: 0.4, muted: true },
        config,
      ),
    ).toEqual({ version: 1, master: 0, sfx: 0.9, alert: 1, ui: 0.3, music: 0.4, muted: true });
    expect(parseAudioSettings({ version: 1, muted: 'true' }, config).muted).toBe(false);
  });

  it('báo lỗi cấu hình khi bước chia hoặc mức mặc định nằm ngoài nấc', () => {
    expect(() => parseAudioConfig({ ...data, mix: { ...data.mix, sliderStep: 0.3 } })).toThrow(
      /sliderStep/,
    );
    expect(() =>
      parseAudioConfig({ ...data, buses: { ...data.buses, ui: { default: 0.23 } } }),
    ).toThrow(/buses.ui.default/);
  });

  it('tính vòng nhạc từ số ô nhịp và yêu cầu ba lớp boss riêng biệt', () => {
    expect(config.music?.prologue.loopSec).toBe(64);
    expect(config.music?.boss.loopSec).toBeCloseTo((24 * 4 * 60) / 140);
    expect(config.music?.boss.stems).toHaveLength(3);
    expect(parseAudioConfig({ ...data, music: undefined }).music).toBeUndefined();
    expect(() =>
      parseAudioConfig({
        ...data,
        music: {
          ...data.music,
          boss: { ...data.music.boss, stems: Array(3).fill(data.music.boss.stems[0]) },
        },
      }),
    ).toThrow(/boss.stems/);
  });

  it('kiểm đủ cue Trạm phản lực, thời lượng ngắn và bus kết quả UI', () => {
    expect(config.station?.cues.jump.durationSec).toBeLessThanOrEqual(0.12);
    expect(config.station?.cues.dash.durationSec).toBeLessThanOrEqual(0.25);
    expect(config.station?.cues.finish.bus).toBe('ui');
    expect(parseAudioConfig({ ...data, station: undefined }).station).toBeUndefined();
    const change = (id: keyof typeof data.station.cues, values: object) => ({
      ...data,
      station: {
        ...data.station,
        cues: { ...data.station.cues, [id]: { ...data.station.cues[id], ...values } },
      },
    });
    expect(() => parseAudioConfig(change('jump', { durationSec: 0.13 }))).toThrow(
      /jump.durationSec/,
    );
    expect(() => parseAudioConfig(change('finish', { bus: 'sfx' }))).toThrow(/finish.bus/);
    expect(() => parseAudioConfig(change('shot', { pitchCents: [] }))).toThrow(/shot.pitchCents/);
    expect(() => parseAudioConfig(change('shot', { pitchCents: [Infinity] }))).toThrow(
      /pitchCents/,
    );
    expect(() =>
      parseAudioConfig({ ...data, station: { ...data.station, landMinSpeed: 0 } }),
    ).toThrow(/landMinSpeed/);
  });
});
