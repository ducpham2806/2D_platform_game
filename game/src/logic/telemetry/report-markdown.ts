/** Định dạng số, nhãn và bảng Markdown cho báo cáo cổng MVP. */
import { addDays, type Device } from './report-data';
import { renderSecondary } from './report-extra';
import type { BrokenRow, BrokenStatus, Conclusion, MvpReport, Verdict } from './report';

export const VERDICT: Record<Verdict, string> = {
  pass: 'Đạt',
  fail: 'Không',
  borderline: 'Biên',
  insufficient: 'Thiếu dữ liệu',
};

const STATUS: Record<BrokenStatus, string> = {
  broken: '🟧 Hỏng',
  ok: 'Không hỏng',
  insufficient: 'Thiếu dữ liệu',
};

const CONCLUSION: Record<Conclusion, string> = {
  pass: 'QUA cổng',
  fail: 'CHƯA QUA cổng',
  undecided: 'CHƯA KẾT LUẬN (còn Biên hoặc Thiếu dữ liệu)',
};

export const DEVICE_LABEL: Record<Device, string> = {
  keyboard: 'Bàn phím',
  touch: 'Cảm ứng',
  gamepad: 'Tay cầm',
};

/** Số kiểu Việt: dấu phẩy thập phân. */
export function fmt(v: number | undefined, digits = 2): string {
  if (v === undefined || Number.isNaN(v)) return '—';
  if (!Number.isFinite(v)) return '∞';
  return v.toFixed(digits).replace('.', ',');
}

export function pct(v: number | undefined): string {
  if (v === undefined || Number.isNaN(v)) return '—';
  if (!Number.isFinite(v)) return '∞';
  return `${Math.round(v * 100)}%`;
}

export function signed(v: number | undefined): string {
  if (v === undefined || Number.isNaN(v)) return '—';
  return v >= 0 ? `+${pct(v)}` : `−${pct(-v)}`;
}

function share(part: number, whole: number): string {
  return whole > 0 ? pct(part / whole) : '—';
}

function brokenValue({ id, value }: BrokenRow): string {
  if (value === undefined) return '—';
  switch (id) {
    case 'H4':
      return `${fmt(value, 1)} s`;
    case 'H3':
      return `× ${fmt(value)}`;
    case 'H2':
      return signed(value);
    default:
      return pct(value);
  }
}

export function renderReport(r: MvpReport, title: string): string {
  const L: string[] = [];
  const h = r.header;
  L.push(`# ${title}`, '');
  L.push('## 1. Đầu trang', '');
  L.push(
    `- Đợt: ${h.waves.join(', ') || '—'}. Build: ${h.builds.join(', ') || '—'}. Dữ liệu: \`${h.data ?? '—'}\`.`,
  );
  L.push(
    `- Ngày 0: ${h.day0 ?? '— (thiếu --day0)'}; cửa sổ đo tới hết ${h.day0 ? addDays(h.day0, h.windowDays) : '—'}.`,
  );
  L.push(
    `- Người chơi: ${h.players} (bàn phím ${h.byDevice.keyboard}, cảm ứng ${h.byDevice.touch}, tay cầm ${h.byDevice.gamepad}; theo thiết bị nhiều giây chơi nhất).`,
  );
  L.push(
    `- Lô: ${h.batches} (bỏ ${h.rejectedBatches} lô sai phong bì); sự kiện: ${h.events}; bỏ vì sai lược đồ: ${h.rejected}; bản trùng: ${h.duplicates}.`,
  );
  L.push(
    `- Sự kiện lọc: ngoài đợt ${h.filtered.wave}, ngoài danh sách build ${h.filtered.build}, ngoài cửa sổ đo ${h.filtered.window}.`,
  );
  L.push(
    `- Install loại: staff ${h.excluded.staff.length}; mọi phiên quá ngắn ${h.excluded.short.length} (trong đó ${h.excluded.shortWithPrologue} đã vào Prologue); ghi rác ${h.excluded.spam.length}; hết sự kiện sau lọc ${h.excluded.filtered.length}.`,
  );
  L.push(
    `- Install chỉ có một phiên ngắn (có thể là tab ẩn danh, làm MV4 thấp hơn thật): ${h.singleShortSession}.`,
  );
  L.push('', `**Kết luận: ${CONCLUSION[r.conclusion]}** (mục 7.4).`, '');

  L.push('## 2. Cổng (MV1–MV7)', '');
  L.push('| Mã | Chỉ số | Giá trị | n | Khoảng 95% | Ngưỡng | Kết quả | Ghi chú |');
  L.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const m of r.gate) {
    const value = m.dir === 'le' ? signed(m.value) : `${pct(m.value)} (${m.hits ?? 0}/${m.n})`;
    const ci = m.ci ? `${fmt(m.ci[0])}–${fmt(m.ci[1])}` : '—';
    const thr = m.dir === 'ge' ? `≥ ${fmt(m.threshold)}` : `≤ +${pct(m.threshold)}`;
    const note = [
      m.note,
      m.verdict === 'insufficient' && m.n < m.minN ? `cần n ≥ ${m.minN}` : undefined,
    ]
      .filter(Boolean)
      .join('; ');
    L.push(
      `| ${m.id} | ${m.label} | ${value} | ${m.n} | ${ci} | ${thr} | ${VERDICT[m.verdict]} | ${note} |`,
    );
  }
  L.push('');

  L.push('## 3. Dấu hiệu hỏng (H1–H4)', '');
  L.push(
    '| Mã | Màn | Ở đâu | Giá trị | n | Kết quả | Chi tiết |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  );
  const rank: Record<BrokenStatus, number> = { broken: 0, insufficient: 1, ok: 2 };
  const rows = [...r.broken].sort(
    (a, b) => a.id.localeCompare(b.id) || rank[a.status] - rank[b.status],
  );
  for (const x of rows) {
    L.push(
      `| ${x.id} | ${x.stage} | ${x.where} | ${brokenValue(x)} | ${x.n} | ${STATUS[x.status]} | ${x.detail} |`,
    );
  }
  L.push('');

  L.push(
    '## 4. Phễu',
    '',
    '| Mốc | Người | % so với mốc đầu | % so với mốc trước |',
    '| --- | --- | --- | --- |',
  );
  const first = r.funnel[0]?.players ?? 0;
  r.funnel.forEach((f, i) => {
    const prev = i > 0 ? (r.funnel[i - 1]?.players ?? 0) : f.players;
    L.push(
      `| ${f.label} | ${f.players} | ${share(f.players, first)} | ${share(f.players, prev)} |`,
    );
  });
  L.push('');

  L.push('## 5. Theo màn', '');
  for (const t of r.stages) {
    L.push(
      `### ${t.stage.name} (\`${t.stage.id}\`)`,
      '',
      `Vào ${t.entered}, xong ${t.cleared} (${share(t.cleared, t.entered)}); xong ngay lượt đầu ${pct(t.firstRunClear)}; chết trung bình trước lần xong đầu ${fmt(t.deathsBeforeClear, 1)}.`,
      '',
    );
    if (t.entered > 0 && t.sections.length > 0) {
      L.push('| Đoạn | Người tới | Chết | Bỏ cuộc kẹt ở đây |', '| --- | --- | --- | --- |');
      for (const s of t.sections)
        L.push(
          `| ${s.section} | ${s.reached} | ${s.deaths} | ${s.stuck} (${share(s.stuck, t.entered)}) |`,
        );
      L.push('');
    }
    if (t.causes.length > 0)
      L.push(
        `Nguyên nhân chết nhiều nhất: ${t.causes.map((c) => `\`${c.cause}\` ${c.count}`).join(', ')}.`,
        '',
      );
  }

  L.push('## 6. Thiết bị', '');
  L.push(
    '| Thiết bị | Người | Lượt | Chết/phút | Hạ boss Stage 1 | Nhảy | Lướt | Bắn |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
  );
  for (const d of r.devices)
    L.push(
      `| ${DEVICE_LABEL[d.device]} | ${d.players} | ${d.runs} | ${fmt(d.deathsPerMin)} | ${pct(d.stage1Clear)} (n ${d.stage1N}) | ${fmt(d.feel.feel_jump, 1)} | ${fmt(d.feel.feel_dash, 1)} | ${fmt(d.feel.feel_shoot, 1)} |`,
    );
  L.push(
    '',
    'Chết/phút gồm cả rơi hố còn máu, bỏ lượt có giảm tốc. Phiếu F1 theo thiết bị lúc trả lời; mục tiêu ≥ 4.',
    '',
  );

  L.push('## 7. Chỉ số phụ', '');
  if (r.secondary.length > 0) L.push(...renderSecondary(r.secondary), '');
  else L.push('Chưa có tham số chỉ số phụ (`telemetry.json → report.targets`).', '');

  L.push('## 8. Việc đề xuất', '');
  for (const x of r.recommendations) L.push(`- ${x}`);
  if (r.notes.length > 0) {
    L.push('', '## Ghi chú tính toán', '');
    for (const n of r.notes) L.push(`- ${n}`);
  }
  L.push('');
  return L.join('\n');
}
