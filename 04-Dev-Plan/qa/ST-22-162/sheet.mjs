// The input images are native-size WebGL captures. Never draw over their pixels.
export function sheet(source, rows) {
  const canvas = document.createElement("canvas");
  const margin = 36;
  const left = 194;
  const pitch = 432;
  canvas.width = left + 5 * pitch + 420 + margin;
  canvas.height = 1220;
  const ctx = canvas.getContext("2d");
  const white = "#edf6ff";
  const muted = "#b4ccdd";
  const mint = "#72f0db";
  const amber = "#ffbd6e";
  const number = new Intl.NumberFormat("vi-VN");
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function label(str, x, y, size, color, weight = 500, align = "left") {
    ctx.textAlign = align;
    ctx.font = weight + " " + size + "px Arial, sans-serif";
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }
  box(0, 0, canvas.width, canvas.height, "#081420");
  const name = source === "draft" ? "Unit-K nháp" : "Kai";
  label(
    name + "   /   Chớp lửa đầu nòng khi bắn sau Dash",
    margin,
    57,
    40,
    white,
    700,
  );
  label(
    "ST-22-162     /     60 Hz",
    canvas.width - margin,
    55,
    26,
    muted,
    600,
    "right",
  );
  label(
    "Cột 0 là lúc bắn. Mỗi cột tiếp theo cách một bước mô phỏng.",
    margin,
    103,
    25,
    muted,
  );
  label("BƯỚC BẮN", margin, 160, 22, muted, 700);
  rows[0].frames.forEach(({ age }, i) => {
    label(
      age === 0 ? "0   ·   Lúc bắn" : "Sau " + age + " bước",
      left + i * pitch + 210,
      160,
      26,
      age === 0 ? amber : white,
      600,
      "center",
    );
  });
  rows.forEach(({ fire, frames }, r) => {
    const y = 181 + r * 328;
    const accent = fire === 14 ? amber : mint;
    box(margin, y, 5, 308, accent);
    label(String(fire), margin + 30, y + 167, 66, accent, 700);
    frames.forEach(({ image, pixels, opacity }, c) => {
      const x = left + pitch * c;
      ctx.drawImage(image, x, y);
      box(x, y + 260, 420, 48, "#102638");
      label(
        number.format(pixels) + " px",
        x + 16,
        y + 293,
        24,
        pixels ? mint : muted,
        700,
      );
      label(
        "Độ mờ " + Math.round(opacity * 100) + "%",
        x + 404,
        y + 293,
        22,
        muted,
        500,
        "right",
      );
    });
  });
  label(
    "px là số điểm ảnh thay đổi khi bật chớp lửa ở cùng tư thế và vị trí đạn.",
    margin,
    1194,
    24,
    muted,
  );
  return canvas;
}
