import { readFileSync, writeFileSync } from "node:fs";
const url = (name) => new URL(name, import.meta.url);
const { rows } = JSON.parse(readFileSync(url("results.json")));
const shot = rows.find((r) => r.fire === 13).frames.filter((f) => f.age >= 0);
const x = (i) => 80 + i * 80;
const y = (deg) => 390 - deg * 3;
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="500" font-family="DejaVu Sans, sans-serif" font-size="15" fill="#d8e2f3">',
  '<rect width="960" height="500" fill="#0c192b"/>',
  '<text x="40" y="42" font-size="23" font-weight="bold">Unit-K nháp · Góc lệch giữa nòng súng và hướng đạn</text>',
  '<text x="40" y="77" fill="#a6b9cf">Bắn ở bước 13 sau Dash · 60 Hz · Góc càng nhỏ, nòng súng càng sát hướng đạn</text>',
  '<rect x="80" y="120" width="400" height="270" fill="#322d29"/>',
  '<text x="280" y="110" fill="#ffd18b" text-anchor="middle">Chớp lửa đang bật</text>',
];
for (let deg = 0; deg <= 90; deg += 15) {
  svg.push(
    `<path d="M80 ${y(deg)}h800" stroke="#405066"/><text x="67" y="${y(deg) + 5}" text-anchor="end">${deg}°</text>`,
  );
}
for (const f of shot)
  svg.push(
    `<text x="${x(f.age)}" y="416" text-anchor="middle">${f.age}</text>`,
  );
svg.push(
  '<text x="480" y="444" text-anchor="middle">Số bước kể từ lúc bắn</text>',
);
for (const [key, color, left, label] of [
  ["angleDeg", "#50e7d1", 155, "KaiActor với GLB nháp"],
  ["isolatedAngleDeg", "#ffbb69", 545, "Clip Shoot phát riêng"],
]) {
  const points = shot.map((f) => [x(f.age), y(f[key])]);
  const dash = key === "angleDeg" ? "" : 'stroke-dasharray="8 6"';
  svg.push(
    `<polyline points="${points.join(" ")}" stroke="${color}" ${dash} stroke-width="3" fill="none"/><path d="M${left} 473h50" stroke="${color}" stroke-width="3" ${dash}/><text x="${left + 64}" y="478" fill="${color}">${label}</text>`,
  );
  for (const [cx, cy] of points)
    svg.push(`<circle cx="${cx}" cy="${cy}" r="4" fill="${color}"/>`);
}
svg.push("</svg>");
writeFileSync(url("angle.svg"), svg.join("\n") + "\n");
