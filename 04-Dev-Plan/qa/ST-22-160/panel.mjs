const format = new Intl.NumberFormat("vi-VN", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const value = (n, unit) => (n == null ? "—" : format.format(n) + " " + unit);

export function panel(pair, slow) {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  const white = "#eef6ff",
    muted = "#abc1d9",
    gold = "#ffcb45",
    cyan = "#55e5e9";
  const step = pair[0].step;
  const blending = (n) => n >= 13 && n <= 18;
  const focus = blending(step) || step === 19;
  function text(str, x, y, size, color, weight = 500, align = "left") {
    ctx.fillStyle = color;
    ctx.font = weight + " " + size + "px Arial, sans-serif";
    ctx.textAlign = align;
    ctx.fillText(str, x, y);
  }
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  box(0, 0, 960, 720, "#07111e");
  text("UNIT-K", 24, 38, 25, cyan, 800);
  text("Bản nháp   /   Dash → Jump   /   85 ms", 132, 38, 24, white, 700);
  text(
    slow ? "Quay chậm  1/12×" : "Tốc độ thực  1×",
    736,
    37,
    20,
    muted,
    600,
    "right",
  );
  box(768, 11, 168, 39, step === 19 ? cyan : focus ? gold : "#1c3048");
  text("BƯỚC  " + step, 852, 38, 21, focus ? "#101c2b" : white, 700, "center");

  pair.forEach(({ image, clip, mm, dv, jumpWeight }, index) => {
    const x = 24 + index * 464;
    const accent = index ? gold : cyan;
    box(x, 62, 448, 600, "#101c2b");
    ctx.drawImage(image, x + 36, 102, 376, 489);
    box(x, 62, 448, 40, focus ? (index ? "#433322" : "#143942") : "#17283e");
    box(x, 62, 5, 40, accent);
    text(index ? "Smoothstep" : "Tuyến tính", x + 16, 89, 21, white, 700);
    const showWeight = step >= 12 && Number.isFinite(jumpWeight);
    const status = showWeight
      ? clip + "   /   Trọng số Jump  " + format.format(jumpWeight * 100) + "%"
      : clip;
    text(status, x + 430, 88, 17, accent, 700, "right");
    if (showWeight) box(x, 100, 448 * jumpWeight, 3, accent);
    box(x, 594, 448, 68, "#142439");
    text("Dịch chuyển", x + 16, 616, 16, muted);
    text("Biến thiên vận tốc", x + 210, 616, 16, muted);
    text(value(mm, "mm"), x + 16, 646, 23, accent, 700);
    text(value(dv, "mm/s"), x + 210, 646, 23, white, 700);
  });

  // The input and highlighted steps retain the same labels at both speeds.
  const first = slow ? 4 : -36;
  const stride = 912 / (slow ? 20 : 60);
  for (let i = first; i <= 23; i++) {
    const color =
      i === step ? white : blending(i) ? gold : i === 19 ? cyan : "#344761";
    box(
      24 + Math.round((i - first) * stride),
      675,
      Math.floor(stride) - 2,
      6,
      color,
    );
  }
  text("●", 24, 706, 18, gold);
  text("Chân phải (FootR)", 45, 706, 16, muted);
  text(
    "Hòa trộn  13–18     /     Kiểm tra sau chuyển tiếp  19",
    480,
    706,
    16,
    white,
    600,
    "center",
  );
  text("ST-22-160    /    60 Hz", 936, 706, 16, muted, 500, "right");
  return canvas;
}
