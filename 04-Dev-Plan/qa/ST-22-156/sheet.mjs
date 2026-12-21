// Each row is sampled at 60 Hz. Columns 0 and 1 precede the input pulse.
export function sheet(rows) {
  const canvas = document.createElement("canvas");
  const margin = 36,
    pitch = 210;
  canvas.width = margin * 2 + 9 * pitch + 200;
  canvas.height = 938;
  const ctx = canvas.getContext("2d");
  const white = "#eef6ff",
    muted = "#a6bed4",
    cyan = "#57e1e3",
    gold = "#ffc165";
  function rect(x, y, w, h, fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }
  function label(value, x, y, size, color, weight = 500, align = "left") {
    ctx.font = weight + " " + size + "px Arial, sans-serif";
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }
  const number = new Intl.NumberFormat("vi-VN", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const format = (value) => (value == null ? "—" : number.format(value));
  rect(0, 0, canvas.width, canvas.height, "#08121e");
  label(
    "KAI   /   Chuyển động giày phải khi lướt trên không",
    margin,
    48,
    33,
    white,
    700,
  );
  label(
    "ST-22-156     /     60 Hz     /     Camera và gốc nhân vật cố định",
    canvas.width - margin,
    46,
    21,
    muted,
    500,
    "right",
  );
  label(
    "Chấm vàng đánh dấu tâm giày phải. Lệnh lướt bắt đầu ở bước 1 của hàng dưới.",
    margin,
    84,
    21,
    muted,
  );
  rows.forEach((frames, row) => {
    const top = 146 + row * 390;
    label(
      row
        ? "02    DASH    /    Nhấn lướt trong một bước"
        : "01    JUMP    /    Tiếp tục nhảy",
      margin,
      top - 15,
      22,
      row ? gold : cyan,
      700,
    );
    frames.forEach(({ image, mm, dv }, i) => {
      const x = margin + i * pitch;
      const hot = row === 1 && (i === 2 || i === 3);
      const accent = hot ? gold : i < 2 ? muted : cyan;
      if (hot) rect(x - 2, top - 2, 204, 354, gold);
      rect(x, top, 200, 350, hot ? "#33291e" : "#172739");
      label("Bước " + (i - 1), x + 100, top + 23, 18, accent, 700, "center");
      ctx.drawImage(image, x, top + 32, 200, 260);
      label("Δs", x + 10, top + 315, 17, muted);
      label(format(mm) + " mm", x + 190, top + 315, 18, white, 600, "right");
      label("Δv", x + 10, top + 339, 17, muted);
      label(format(dv) + " mm/s", x + 190, top + 339, 18, white, 600, "right");
    });
  });
  label(
    "Δs   Quãng dịch chuyển giữa hai bước      /      Δv   Độ lớn chênh lệch hai vector vận tốc liên tiếp      /      —   Chưa đủ mẫu",
    margin,
    921,
    19,
    muted,
  );
  return canvas;
}
