"""Tool-washing fixtures for Verdant, authored Z-up and facing -Y."""

from math import cos, pi, sin, tau

from build_thorna import ModelPart
from build_verdant_service import box


WASH_PALETTE = {
    "Wash basin": ("749189", 0.70, 0.27, 0.0),
    "Wash metal": ("9CAEA2", 0.62, 0.32, 0.0),
    "Garden hose": ("526D5A", 0.91, 0.02, 0.0),
}


def make_wash_station():
    station = ModelPart("WashStation", None)
    for x in (-0.69, 0.69):
        for y in (-0.30, 0.30):
            box(station, (x, y, 0.039), (0.21, 0.20, 0.078), "Service chassis")
            box(station, (x, y, 0.482), (0.106, 0.106, 0.9), "Frame mount")
        box(station, (x, 0, 0.64), (0.13, 0.68, 0.094), "Frame enamel")
    box(station, (0, 0.30, 0.26), (1.48, 0.093, 0.10), "Frame mount")
    box(station, (0, 0, 0.832), (1.55, 0.69, 0.10), "Service chassis")
    box(station, (0.69, 0, 0.955), (0.10, 0.68, 0.092), "Frame mount")

    # Five joined profile rings leave a shallow, open interior rather than a solid lid.
    rings = []
    for width, depth, z in (
        (0.87, 0.49, 0.83), (1.09, 0.78, 1.075), (1.05, 0.735, 1.09),
        (0.94, 0.62, 1.085), (0.81, 0.45, 0.901),
    ):
        x, y, cut = width / 2, depth / 2, 0.078
        rings.extend((u - 0.24, v, z) for u, v in (
            (-x + cut, -y), (x - cut, -y), (x, -y + cut), (x, y - cut),
            (x - cut, y), (-x + cut, y), (-x, y - cut), (-x, -y + cut),
        ))
    bands = ("Wash basin", "Wash metal", "Wash metal", "Wash basin")
    faces = [tuple(reversed(range(8)))]
    for band in range(len(bands)):
        start = band * 8
        for i in range(8):
            next_corner = (i + 1) % 8
            faces.append((start + i, start + next_corner, start + next_corner + 8, start + i + 8))
    faces.append(tuple(range(32, 40)))
    station.add(rings, faces, "Wash basin")
    station.face_materials[-len(faces):] = [
        "Service chassis", *(surface for surface in bands for _ in range(8)), "Wash basin",
    ]
    station.stem([(-0.28, 0.015, 0.899), (-0.28, 0.015, 0.911)],
                 (0.093, 0.087), "Wash metal", sides=9)
    station.stem([(-0.28, 0.015, 0.91), (-0.28, 0.015, 0.915)],
                 (0.057, 0.057), "Service recess", sides=8)

    box(station, (0.516, 0, 1.031), (0.522, 0.73, 0.070), "Wash basin")
    for x in (0.31, 0.72):
        box(station, (x, 0, 1.076), (0.034, 0.635, 0.020), "Wash metal")
    for y in (-0.251, 0.25):
        box(station, (0.516, y, 1.075), (0.36, 0.029, 0.018), "Wash metal")

    box(station, (-0.255, 0.335, 1.082), (0.57, 0.148, 0.105), "Wash metal")
    station.stem([(-0.39, 0.337, 1.11), (-0.39, 0.337, 1.38),
                  (-0.39, 0.292, 1.535), (-0.39, 0.189, 1.603),
                  (-0.39, 0.056, 1.587), (-0.39, -0.039, 1.478)],
                 (0.077, 0.054, 0.048, 0.048, 0.044, 0.048), "Wash metal", sides=9)
    station.stem([(-0.39, -0.029, 1.491), (-0.39, -0.042, 1.46)],
                 (0.048, 0.048), "Service recess", sides=8)
    station.stem([(-0.096, 0.335, 1.13), (-0.096, 0.335, 1.231)],
                 (0.067, 0.052), "Irrigation fittings", sides=8)
    box(station, (-0.096, 0.330, 1.237), (0.176, 0.065, 0.044), "Inspection enamel")
    return station


def make_hose_reel():
    reel = ModelPart("HoseReel", None)
    box(reel, (0, 0.044, 0), (0.38, 0.21, 0.20), "Service chassis")
    reel.stem([(0, -0.248, 0), (0, -0.079, 0)], (0.185, 0.185), "Frame mount", sides=10)
    for y in (-0.056, -0.287):
        reel.stem([(0, y, 0), (0, y - 0.045, 0)], (0.289, 0.286), "Wash basin", sides=13)
    coil = []
    steps = 36
    for i in range(steps + 1):
        angle = 2.75 * tau * i / steps
        coil.append((0.227 * cos(angle), -0.095 - 0.178 * i / steps, 0.227 * sin(angle)))
    coil.extend([(-0.025, -0.283, -0.33), (-0.10, -0.248, -0.454)])
    reel.stem(coil, [0.026] * len(coil), "Garden hose", sides=5)
    reel.stem([(-0.093, -0.25, -0.444), (-0.121, -0.239, -0.49)],
              (0.033, 0.030), "Irrigation fittings", sides=7)
    reel.stem([(0, -0.328, 0), (0, -0.375, 0)],
              (0.079, 0.059), "Service trim", sides=8)
    return reel


def make_wash_tray():
    tray = ModelPart("WashTray", None)
    box(tray, (0, 0, 0.028), (0.372, 0.383, 0.056), "Frame mount")
    for x in (-0.171, 0.171):
        box(tray, (x, 0, 0.065), (0.029, 0.383, 0.027), "Wash metal")
    for y in (-0.153, -0.077, 0, 0.077, 0.153):
        box(tray, (0, y, 0.075), (0.315, 0.026, 0.018), "Wash metal")
    # A short brush is parked diagonally on the drying tray.
    tray.stem([(-0.122, -0.107, 0.116), (-0.024, -0.027, 0.135),
               (0.119, 0.123, 0.139)], (0.036, 0.041, 0.027), "Nursery worktop", sides=6)
    box(tray, (-0.073, -0.067, 0.114), (0.126, 0.118, 0.039), "Trellis timber")
    return tray
