"""Reusable Verdant utility props, authored Z-up and facing -Y in Blender.

The three rigid modules reuse the existing service palette. CableTray joins at
X=+/-1.40, while JunctionCabinet and ServiceSupport have ground anchors at Z=0.
They are scenery only: collision and combat signals remain owned by the game.
"""

from math import pi

from build_thorna import ModelPart
from build_verdant_service import box


def make_cable_tray():
    tray = ModelPart("CableTray", None)
    # An open ladder tray makes the cables visible from the game's high camera.
    # The lower flange is the placement anchor; matching ends meet at +/-1.40 m.
    box(tray, (0, 0, 0.045), (2.80, 0.48, 0.09), "Service chassis")
    for side in (-1, 1):
        box(tray, (0, side * 0.234, 0.18), (2.80, 0.045, 0.27), "Service enamel")
        box(tray, (0, side * 0.242, 0.321), (2.80, 0.075, 0.035), "Service trim")
        for x in (-1.22, -0.61, 0, 0.61, 1.22):
            box(tray, (x, side * 0.261, 0.171), (0.085, 0.038, 0.19), "Service chassis")
    for x in (-1.32, 0, 1.32):
        box(tray, (x, 0, 0.092), (0.105, 0.46, 0.055), "Service trim")
    for i, y in enumerate((-0.127, 0, 0.127)):
        # A restrained bend and collars read as cable, rather than more pipework.
        surface = "Service recess" if i != 1 else "Service enamel"
        points = [(-1.40, y, 0.158), (-0.74, y + 0.018, 0.164),
                  (0.65, y - 0.014, 0.164), (1.40, y, 0.158)]
        tray.stem(points, (0.045, 0.045, 0.045, 0.045), surface, sides=6)
        for x in (-1.14, 1.14):
            tray.stem([(x - 0.042, y, 0.16), (x + 0.042, y, 0.16)],
                      (0.054, 0.054), "Service chassis", sides=6)
    return tray


def make_junction_cabinet():
    cabinet = ModelPart("JunctionCabinet", None)
    # A low, broad insulated enclosure distinguishes it from the tall control UI.
    for x in (-0.37, 0.37):
        for y in (-0.21, 0.21):
            box(cabinet, (x, y, 0.045), (0.20, 0.18, 0.09), "Service chassis")
    box(cabinet, (0, 0.025, 0.14), (1.03, 0.66, 0.17), "Service chassis")
    cabinet.plate_front([(-0.49, 0.20), (0.49, 0.20), (0.49, 1.16),
                         (0.35, 1.35), (-0.35, 1.35), (-0.49, 1.22)],
                        -0.31, 0.61, "Service enamel", bevel=0.91)
    cabinet.plate_front([(-0.39, 0.28), (0.39, 0.28), (0.39, 1.08),
                         (0.29, 1.20), (-0.39, 1.20)],
                        -0.336, 0.045, "Service trim", bevel=0.98)
    cabinet.plate_front([(-0.345, 0.32), (0.345, 0.32), (0.345, 1.05),
                         (0.255, 1.155), (-0.345, 1.155)],
                        -0.352, 0.034, "Service enamel", bevel=0.98)
    # Recessed seam, recessed screw heads, and a wide latch survive downscaling.
    box(cabinet, (0.218, -0.377, 0.75), (0.10, 0.060, 0.23), "Service chassis")
    box(cabinet, (0.218, -0.418, 0.75), (0.055, 0.032, 0.13), "Service trim")
    for x in (-0.29, 0.29):
        for z in (0.38, 1.055):
            cabinet.stem([(x, -0.371, z), (x, -0.358, z)],
                         (0.024, 0.024), "Service recess", sides=6)
    for z in (0.49, 0.57):
        box(cabinet, (-0.09, -0.376, z), (0.35, 0.024, 0.027), "Service recess")
    # Two sealed top-entry sockets provide a matching connection for tray cables.
    for x in (-0.21, 0.21):
        cabinet.stem([(x, 0.06, 1.29), (x, 0.06, 1.40)],
                     (0.085, 0.072), "Service chassis", sides=8)
        cabinet.stem([(x, 0.06, 1.40), (x, 0.06, 1.43)],
                     (0.078, 0.078), "Service trim", sides=8)
        cabinet.stem([(x, 0.06, 1.432), (x, 0.06, 1.435)],
                     (0.043, 0.043), "Service recess", sides=8)
    return cabinet


def make_service_support():
    support = ModelPart("ServiceSupport", None)
    # A ground-mounted trestle. The 0.72 m saddle receives CableTray's Z=0 flange.
    for side in (-1, 1):
        x = side * 0.27
        box(support, (x, 0, 0.05), (0.23, 0.62, 0.10), "Service chassis")
        box(support, (x, 0, 0.36), (0.12, 0.23, 0.56), "Service enamel")
        box(support, (x, 0, 0.65), (0.18, 0.31, 0.09), "Service trim")
        support.stem([(x, -0.20, 0.11), (x, 0, 0.55)],
                     (0.046, 0.046), "Service chassis", sides=4, roll=pi / 4)
        for y in (-0.22, 0.22):
            support.stem([(x, y, 0.10), (x, y, 0.127)],
                         (0.041, 0.041), "Service trim", sides=6)
    box(support, (0, 0, 0.69), (0.88, 0.48, 0.06), "Service chassis")
    for side in (-1, 1):
        box(support, (0, side * 0.22, 0.75), (0.88, 0.045, 0.13), "Service enamel")
    box(support, (0, 0.06, 0.29), (0.58, 0.11, 0.075), "Service chassis")
    return support
