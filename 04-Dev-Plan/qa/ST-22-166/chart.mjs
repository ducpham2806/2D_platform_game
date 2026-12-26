import { readFileSync, writeFileSync } from "node:fs";
const url = (p) => new URL(p, import.meta.url);
const { rows } = JSON.parse(readFileSync(url("results.json")));
const lines = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 846 410" font-family="sans-serif" font-size="16" fill="#e8efff">',
  "<title>Đỉnh thay đổi vận tốc đầu nòng Unit-K so với bản gốc</title>",
  '<rect width="846" height="410" rx="16" fill="#101927"/>',
  '<text x="26" y="40" font-size="23" font-weight="bold">Đỉnh Δv đầu nòng khi dùng Shoot 4 bước</text>',
  '<text x="26" y="71" fill="#adc4df">Mỗi ô ghi mức tăng so với bản gốc (m/s) và thời điểm đạt đỉnh tính từ lúc bắn.</text>',
  '<text x="26" y="110">Nâng tay</text>',
];
for (let fire = 13; fire <= 19; fire++) {
  const x = 142 + (fire - 13) * 98;
  lines.push(
    `<text x="${x + 46}" y="110" text-anchor="middle">Bước ${fire}</text>`,
  );
  const base = rows.find((r) => r.fire === fire && !r.steps && !r.strength);
  for (const r of rows.filter((r) => r.fire === fire && r.steps)) {
    const y = 124 + Math.round(r.strength * 8) * 60;
    if (fire === 13)
      lines.push(
        `<text x="26" y="${y + 32}">${(100 * r.strength).toLocaleString("vi-VN")}%</text>`,
      );
    const peak = r.samples.find((f) => f.i >= 7 && f.deltaV === r.peakDeltaV);
    const diff = r.peakDeltaV - base.peakDeltaV;
    lines.push(`<rect x="${x}" y="${y}" width="92" height="55" rx="5" fill="#ef774b" fill-opacity="${0.12 + diff * 0.17}"/>
<g text-anchor="middle"><text x="${x + 46}" y="${y + 22}" font-weight="bold">+${diff.toFixed(2).replace(".", ",")}</text>
<text x="${x + 46}" y="${y + 43}" font-size="14">sau ${peak.i - fire} bước</text></g>`);
  }
}
lines.push(
  '<text x="26" y="390" fill="#adc4df">Cột thể hiện bước nhận lệnh bắn. Chớp lửa tắt sau 5 bước ở 60 Hz.</text></svg>',
);
writeFileSync(url("peaks.svg"), lines.join("\n") + "\n");
