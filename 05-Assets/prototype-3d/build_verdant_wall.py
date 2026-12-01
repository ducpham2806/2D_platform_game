"""Infill modules for Verdant's greenhouse bays, authored Z-up in Blender."""

from build_thorna import ModelPart
from build_verdant_roof import GLASS, beam
from build_verdant_service import box


SILL_HEIGHT = 0.75
HEADER_HEIGHT = 3.75


def make_wall_glazing():
    glazing = ModelPart("WallGlazing", None)
    for z in (SILL_HEIGHT, HEADER_HEIGHT):
        box(glazing, (0, 0, z), (2.70, 0.26, 0.11), "Frame mount")
    for x in (-1.28, 1.28):
        box(glazing, (x, 0, 2.25), (0.095, 0.18, 2.93), "Frame enamel")

    # Two offset tracks and a gap on the right suggest a partly open sash.
    bottom, top = 0.84, 3.66
    for left, right, depth in ((-1.21, 0.09, 0.02), (0.12, 0.94, -0.068)):
        center = (left + right) / 2
        for z in (bottom, top):
            box(glazing, (center, depth, z), (right - left, 0.075, 0.064), "Frame enamel")
        for x in (left, right):
            box(glazing, (x, depth, (top + bottom) / 2),
                (0.062, 0.075, top - bottom), "Frame enamel")
        glazing.add(
            [(left, depth, bottom), (right, depth, bottom),
             (right, depth, top), (left, depth, top)],
            [(0, 1, 2, 3)], GLASS,
        )

    for z in (1.98, 2.23):
        box(glazing, (0.94, -0.126, z), (0.072, 0.11, 0.065), "Frame mount")
    box(glazing, (0.94, -0.199, 2.105), (0.055, 0.058, 0.29), "Nursery rim")
    return glazing


def make_wall_kickplate():
    kickplate = ModelPart("WallKickplate", None)
    for center in (-2.00, 0.0, 2.00):
        box(kickplate, (center, 0, 0.39), (1.94, 0.10, 0.68), "Frame enamel")
        for offset in (-0.64, -0.32, 0.0, 0.32, 0.64):
            box(kickplate, (center + offset, -0.047, 0.39),
                (0.058, 0.065, 0.54), "Frame mount")
    box(kickplate, (0, 0.02, 0.09), (5.98, 0.20, 0.10), "Frame mount")
    box(kickplate, (0, 0, 0.72), (5.98, 0.24, 0.08), "Frame mount")
    return kickplate


def make_wall_brace():
    brace = ModelPart("WallBrace", None)
    start = (-1.20, 0, SILL_HEIGHT + 0.09)
    end = (1.20, 0, HEADER_HEIGHT - 0.09)
    beam(brace, start, end, 0.094, "Frame enamel")
    for x, _, z in (start, end):
        box(brace, (x, 0, z), (0.27, 0.24, 0.25), "Frame mount")
        for offset in (-0.08, 0.08):
            box(brace, (x + offset, -0.14, z), (0.04, 0.04, 0.04), "Nursery rim")
    return brace
