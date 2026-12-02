"""Modular fixtures for suspended cultivation in Verdant, authored Z-up."""

from math import cos, pi, sin, tau

from build_thorna import ModelPart
from build_verdant_roof import beam
from build_verdant_service import box


GROW_STATION_PALETTE = {
    "Grow diffuser": ("8AA99E", 0.62, 0.08, 0.23),
    "Planter shell": ("817661", 0.87, 0.12, 0.0),
}

RAIL_REACH = 1.01
RAIL_DROP = 0.16


def make_grow_rail():
    rail = ModelPart("GrowRail", None)
    for x in (-1.24, 1.24):
        box(rail, (x, 0.02, 0.02), (0.26, 0.25, 0.37), "Frame mount")
        beam(rail, (x, 0.025, 0), (x, -RAIL_REACH, -RAIL_DROP), 0.072, "Frame enamel")
        beam(rail, (x, 0.025, 0.15), (x, -0.69, -0.11), 0.044, "Frame mount")
    box(rail, (0, -RAIL_REACH, -RAIL_DROP), (3.24, 0.16, 0.12), "Frame enamel")
    box(rail, (0, -RAIL_REACH - 0.035, -RAIL_DROP - 0.047),
        (3.18, 0.11, 0.052), "Service chassis")
    for x in (-1.60, 1.60):
        box(rail, (x, -RAIL_REACH, -RAIL_DROP), (0.08, 0.195, 0.15), "Nursery rim")
    return rail


def make_grow_lamp():
    lamp = ModelPart("GrowLamp", None)
    for x in (-0.46, 0.46):
        box(lamp, (x, 0, -0.024), (0.12, 0.22, 0.14), "Frame mount")
        box(lamp, (x, 0, -0.129), (0.054, 0.064, 0.17), "Service trim")
    lamp.plate_front(
        [(-0.72, -0.31), (0.72, -0.31), (0.68, -0.22), (0.56, -0.165),
         (-0.56, -0.165), (-0.68, -0.22)], -0.16, 0.32, "Service chassis", bevel=0.96,
    )
    for x in (-0.43, 0, 0.43):
        box(lamp, (x, 0, -0.313), (0.39, 0.21, 0.039), "Grow diffuser")
        box(lamp, (x, -0.156, -0.295), (0.39, 0.02, 0.037), "Grow diffuser")
    for x in (-0.665, 0.665):
        box(lamp, (x, 0, -0.266), (0.064, 0.30, 0.104), "Nursery rim")
    return lamp


def make_hanging_planter():
    planter = ModelPart("HangingPlanter", None)
    box(planter, (0, 0, -0.025), (0.16, 0.22, 0.14), "Frame mount")
    for x, y in ((-0.32, -0.18), (0.32, -0.18), (0.0, 0.305)):
        beam(planter, (0, 0, -0.08), (x, y, -0.66), 0.025, "Nursery rim")

    sides = 8
    bands = (
        (-0.99, 0.255), (-0.72, 0.385), (-0.66, 0.43),
        (-0.66, 0.366), (-0.735, 0.321),
    )
    rings = [
        (cos(tau * i / sides + pi / sides) * radius,
         sin(tau * i / sides + pi / sides) * radius, height)
        for height, radius in bands for i in range(sides)
    ]
    faces = [tuple(reversed(range(sides)))]
    band_surfaces = ("Planter shell", "Frame mount", "Nursery rim", "Planter shell")
    for band in range(len(band_surfaces)):
        start = sides * band
        faces.extend(
            (start + i, start + (i + 1) % sides,
             start + (i + 1) % sides + sides, start + i + sides)
            for i in range(sides)
        )
    faces.append(tuple(range(len(rings) - sides, len(rings))))
    planter.add(rings, faces, "Planter shell")
    planter.face_materials[-len(faces):] = [
        "Planter shell", *(surface for surface in band_surfaces for _ in range(sides)), "Potting soil",
    ]

    # A few stems turn over the rim to break the outline beneath the rail.
    for i, angle in enumerate((0.26, 1.71, 3.37, 4.71, 5.55)):
        dx, dy = cos(angle), sin(angle)
        tip_z = (-0.98, -0.65, -0.9, -1.12, -1.03)[i]
        path = [
            (0.13 * dx, 0.13 * dy, -0.72), (0.35 * dx, 0.35 * dy, -0.56),
            (0.48 * dx, 0.48 * dy, min(-0.7, tip_z + 0.11)),
        ]
        planter.stem(path, (0.024, 0.022, 0.012), "Vine stem", sides=4)
        planter.blade(path[1], (0.48 * dx - 0.15 * dy, 0.48 * dy + 0.15 * dx, -0.56),
                      0.088, 0.036, "Young leaves", side=(-dy, dx, 0))
        planter.blade(path[-1], (0.64 * dx, 0.64 * dy, tip_z),
                      0.105, 0.043, "Broadleaf face", side=(-dy, dx, 0))
    return planter
