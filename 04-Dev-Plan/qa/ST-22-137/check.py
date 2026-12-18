"""Verify timing, displacements and decoded frames against the sampled meshes."""
import json
import subprocess
from pathlib import Path

import numpy as np
from render import compose, data, mesh

video = Path(__file__).with_name("run.mp4")
info = json.loads(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_streams", "-of", "json", video
]))["streams"][0]
assert (info["width"], info["height"], info["avg_frame_rate"]) == (1440, 810, "30/1")
rows = data["timeline"]
assert len(rows) == 205
for part, start, stop, dt in [(0, 0, 108, 1/180), (1, 108, 205, 1/15360)]:
    section = rows[start:stop]
    assert all(r["part"] == part for r in section)
    assert section[len(section)//2]["t"] == 0
    times = [r["t"] - data["duration"] if r["i"] < 0 else r["t"] for r in section]
    assert np.allclose(np.diff(times), dt, atol=1e-9, rtol=0)

assert mesh.shape == (204, 3, 6995, 3)
assert np.isfinite(mesh).all()
peaks = np.linalg.norm(mesh - mesh[:, :1], axis=3).max(axis=2)*1000
reported = [[p["peakMm"] for p in frame] for frame in data["stats"]]
assert np.allclose(peaks, reported, atol=1e-10, rtol=0)
assert {r["frame"] for r in rows} == set(range(len(mesh)))
gap = np.linalg.norm(mesh[:, 1]-mesh[:, 2], axis=2).max()
assert 0 < gap*880 < 1
print("Peak ST128 vs 8-16 (µm)", gap*1e6)
errors = []
with subprocess.Popen(["ffmpeg", "-v", "error", "-xerror", "-i", video,
                       "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                      stdout=subprocess.PIPE) as proc:
    for row in rows:
        raw = proc.stdout.read(810*1440*3)
        pixels = np.frombuffer(raw, np.uint8).reshape(810, 1440, 3)
        errors.append(np.abs(pixels-np.asarray(compose(row), np.int16)).mean())
    assert not proc.stdout.read(1)
    assert proc.wait() == 0
print("Decoded frames", len(errors), "max mean RGB error", max(errors))
assert max(errors) < 5
