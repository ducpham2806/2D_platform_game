"""Reusable potting station props, authored Z-up and facing -Y in Blender."""

from math import pi

from build_thorna import ModelPart
from build_verdant_service import box


NURSERY_PALETTE = {
    "Nursery worktop": ("AEAB8F", 0.88, 0.06, 0.0),
    "Nursery label": ("A9B8A0", 0.86, 0.04, 0.0),
}


def tray(part, x, y, z, width, depth, planted=False):
    """A shallow tray with an inset top so the rim reads from above."""
    rings = []
    for height, inset in ((0, 0.85), (0.115, 1.0), (0.115, 0.84), (0.064, 0.79)):
        rings.extend(
            (x + mx * width * inset / 2, y + my * depth * inset / 2, z + height)
            for mx, my in ((-1, -1), (1, -1), (1, 1), (-1, 1))
        )
    bands = ("Nursery enamel", "Nursery rim", "Nursery enamel")
    faces = [(3, 2, 1, 0)]
    for band in range(len(bands)):
        at = 4 * band
        faces.extend((at + i, at + (i + 1) % 4, at + (i + 1) % 4 + 4, at + i + 4)
                     for i in range(4))
    faces.append((12, 13, 14, 15))
    part.add(rings, faces, "Nursery enamel")
    part.face_materials[-len(faces):] = [
        "Frame mount", *(surface for surface in bands for _ in range(4)), "Potting soil",
    ]
    if planted:
        for i, offset in enumerate((-0.29, 0.0, 0.29)):
            stem_x = x + width * offset
            tip = (stem_x, y, z + 0.23 + (i % 2) * 0.035)
            part.stem([(stem_x, y, z + 0.062), tip], (0.023, 0.011), "Vine stem", sides=4)
            for sign, leaf in ((-1, "Canopy leaf"), (1, "Young leaves")):
                end = (stem_x + sign * 0.16, y + sign * 0.07, tip[2] + 0.09)
                part.blade(tip, end, 0.056, 0.028, leaf, side=(0, 1, 0))


def make_potting_bench():
    bench = ModelPart("PottingBench", None)
    for x in (-1.12, 1.12):
        for y in (-0.37, 0.37):
            box(bench, (x, y, 0.49), (0.13, 0.14, 0.98), "Frame mount")
            box(bench, (x, y, 0.045), (0.21, 0.21, 0.09), "Service chassis")
    box(bench, (0, 0, 0.98), (2.62, 1.08, 0.14), "Nursery worktop")
    box(bench, (0, -0.48, 0.88), (2.51, 0.12, 0.12), "Nursery enamel")
    box(bench, (0, 0.37, 0.37), (2.30, 0.12, 0.095), "Frame mount")
    box(bench, (0, 0.09, 0.37), (2.28, 0.49, 0.075), "Nursery enamel")
    box(bench, (0, 0.47, 1.18), (2.62, 0.12, 0.26), "Nursery enamel")
    box(bench, (0, 0.47, 1.33), (2.65, 0.13, 0.04), "Nursery rim")
    box(bench, (0.89, -0.55, 0.89), (0.33, 0.025, 0.058), "Nursery label")
    tray(bench, -0.56, -0.025, 1.05, 0.99, 0.59)
    tray(bench, 0.65, 0.02, 1.05, 0.82, 0.60, planted=True)
    return bench


def make_nursery_rack():
    rack = ModelPart("NurseryRack", None)
    for x in (-0.83, 0.83):
        for y in (-0.34, 0.34):
            box(rack, (x, y, 1.04), (0.104, 0.11, 2.08), "Frame mount")
            box(rack, (x, y, 0.04), (0.18, 0.17, 0.08), "Service chassis")
    for i, z in enumerate((0.28, 0.99, 1.71)):
        box(rack, (0, 0, z), (1.70, 0.79, 0.085), "Nursery enamel")
        box(rack, (0, -0.392, z - 0.015), (1.73, 0.055, 0.133), "Nursery rim")
        box(rack, (0.54, -0.423, z - 0.008), (0.25, 0.018, 0.054), "Nursery label")
        tray(rack, -0.26 if i == 1 else 0.18, 0, z + 0.043, 1.02, 0.59, planted=i > 0)
    rack.stem(
        [(-0.79, 0.339, 0.28), (0.79, 0.339, 1.70)],
        (0.048, 0.048), "Frame mount", sides=4, roll=pi / 4,
    )
    return rack


def make_nursery_cart():
    cart = ModelPart("NurseryCart", None)
    for x in (-0.58, 0.58):
        for sign in (-1, 1):
            cart.stem(
                [(x, sign * 0.31, 0.15), (x, sign * 0.44, 0.15)],
                (0.15, 0.15), "Service recess", sides=10, roll=pi / 10,
            )
            cart.stem(
                [(x, sign * 0.44, 0.15), (x, sign * 0.462, 0.15)],
                (0.067, 0.063), "Service trim", sides=8,
            )
            box(cart, (x, sign * 0.31, 0.285), (0.115, 0.10, 0.22), "Service chassis")
    box(cart, (0, 0, 0.37), (1.62, 0.89, 0.12), "Service enamel")
    box(cart, (-0.76, 0, 0.45), (0.1, 0.85, 0.13), "Nursery rim")
    box(cart, (0, -0.415, 0.457), (1.54, 0.085, 0.14), "Nursery rim")
    box(cart, (0, 0.415, 0.457), (1.54, 0.085, 0.14), "Nursery rim")
    for y in (-0.35, 0.35):
        cart.stem(
            [(0.67, y, 0.40), (0.93, y, 1.02), (1.10, y, 1.02)],
            (0.052, 0.052, 0.052), "Service enamel", sides=6,
        )
    cart.stem(
        [(1.10, -0.35, 1.02), (1.10, 0.35, 1.02)],
        (0.069, 0.069), "Nursery worktop", sides=6,
    )
    tray(cart, -0.04, 0, 0.43, 1.15, 0.62, planted=True)
    return cart
