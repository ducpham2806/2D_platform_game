"""Render ST136 poses in a shared orthographic camera. Pipe RGB to ffmpeg."""
import ctypes as c
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

root = Path(sys.argv[1])
data = json.loads((root / "timeline.json").read_text())
faces = np.fromfile(root / "faces.bin", np.int32).reshape(-1, 4)
mesh = np.memmap(root / "mesh.bin", "d", "r").reshape(-1, 3, 6995, 3)
assert faces[:, :3].min() >= 0 and faces[:, :3].max() < mesh.shape[2]
draw = c.CDLL(str((root / "raster.so").resolve())).draw
draw.argtypes = [c.c_void_p, c.c_int, c.c_int, c.c_void_p, c.c_void_p, c.c_int]
draw.restype = None
W, H = 448, 548
ink, muted = "#e7f1fc", "#9bb4ca"
accents = ["#bccfe1", "#4de2ee", "#ffbd65"]
fonts = {s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans" +
         ("-Bold" if s >= 22 else "") + ".ttf", s) for s in [16, 18, 22, 30]}
bg = Image.new("RGB", (W*2, H*2), "#172735")
grid = ImageDraw.Draw(bg)
for j in range(0, W*2, 112):
    grid.line((j, 0, j, H*2), "#1e3041", 2)
for j in range(0, H*2, 112):
    grid.line((0, j, W*2, j), "#1e3041", 2)


def render(a, close):
    scale, center = (880, .43) if close else (284, .03)
    x, y, z = a.T
    points = np.column_stack((W + 2*scale*(z-center), 1040-2*scale*y, -2*scale*x))
    if not close:
        assert points[:, 0].min() > 0 and points[:, 0].max() < W*2
        assert points[:, 1].min() > 0 and points[:, 1].max() <= H*2
    rgb = np.array(bg)
    rgb[1040:1043] = (91, 132, 156)
    draw(rgb.ctypes.data, W*2, H*2, points.ctypes.data, faces.ctypes.data, len(faces))
    return Image.fromarray(rgb).resize((W, H), Image.Resampling.LANCZOS)


def compose(row):
    image = Image.new("RGB", (1440, 810), "#09141f")
    pen = ImageDraw.Draw(image)
    def label(x, y, s, size=18, color=ink):
        pen.text((x, y), s, fill=color, font=fonts[size])
    close, frame = row["part"], row["frame"]
    label(32, 21, "UNIT-K    /    RUN", 30)
    label(345, 32, "CYBER VANGUARD     •     DRAFT     /     ST-22-137", 16, muted)
    label(1000, 26, "02    /    RIGHT FOOT     •     ~512× SLOW" if close else
          "01    /    FULL CYCLE     •     6× SLOW", 18, accents[1])
    panels = {}
    for k, name in enumerate(["ST112    /    Baseline", "ST128    /    8–8", "ST136    /    8–16"]):
        x = 32 + 464*k
        label(x, 78, name, 22, accents[k])
        pen.rectangle((x, 115, x+W-1, 118), accents[k])
        a = mesh[frame, k]
        # Reuse identical poses before rasterization.
        key = a.tobytes()
        if key not in panels:
            panels[key] = render(a, close)
        image.paste(panels[key], (x, 120))
        peak = data["stats"][frame][k]["peakMm"] * 1000
        label(x, 681, "Max 3D offset vs ST112", 16, muted)
        label(x+294, 675, f"{peak:6.2f} µm", 22, accents[k])
        pen.rectangle((x, 714, x+W-1, 718), "#233847")
        if peak > 0:
            pen.rectangle((x, 714, x+round(peak/20*(W-1)), 718), accents[k])
    t = row["t"] - (data["duration"] if row["i"] < 0 else 0)
    label(32, 755, f"{1000*t:+9.3f} ms", 22)
    label(240, 759, "LOOP SEAM", 16, accents[2])
    pen.line((398, 770, 1406, 770), "#304959", 4)
    pen.line((902, 752, 902, 788), accents[2], 2)
    cursor = 902 + round(504*row["i"]/(48 if close else 54))
    pen.ellipse((cursor-8, 762, cursor+8, 778), fill=ink)
    return image


if __name__ == "__main__":
    if len(sys.argv) > 2:
        compose(data["timeline"][int(sys.argv[2])]).save(root / "preview.png")
    else:
        for row in data["timeline"]:
            sys.stdout.buffer.write(compose(row).tobytes())
