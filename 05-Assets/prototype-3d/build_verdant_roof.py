"""Roof modules for the rear Verdant bays, authored Z-up in Blender."""

from math import atan, hypot, pi

from build_thorna import ModelPart
from build_verdant_service import box


ROOF_PROFILE = (
    (-3.10, 3.75), (-2.43, 4.69), (0, 5.80), (2.43, 4.69), (3.10, 3.75),
)
INNER_SLOPE = (ROOF_PROFILE[2][1] - ROOF_PROFILE[3][1]) / ROOF_PROFILE[3][0]
VENT_SLOPE_ANGLE = atan(INNER_SLOPE)
LOUVER_LIFT = 0.168
ROOF_DEPTH = 2.20
GLASS = "Roof glazing"
GLASS_OPACITY = 0.43
ROOF_PALETTE = {
    GLASS: ("76948B", 0.60, 0.0, 0.0),
    "Vent louver": ("739687", 0.77, 0.25, 0.0),
}


def finish_roof_materials(materials):
    glass = materials[GLASS]
    glass.surface_render_method = "BLENDED"
    glass.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = GLASS_OPACITY
    glass.diffuse_color[3] = GLASS_OPACITY


def roof_height(x):
    return ROOF_PROFILE[2][1] - abs(x) * INNER_SLOPE


def beam(part, a, b, radius, surface):
    part.stem([a, b], (radius, radius), surface, sides=4, roll=pi / 4)


def make_roof_span():
    span = ModelPart("RoofSpan", None)
    rim = [(x, ROOF_DEPTH, height) for x, height in ROOF_PROFILE]
    for a, b in zip(rim, rim[1:]):
        beam(span, a, b, 0.102, "Frame enamel")
    for x, height in ROOF_PROFILE:
        beam(span, (x, 0.045, height), (x, ROOF_DEPTH, height), 0.095, "Frame enamel")
    for x in (-1.34, 1.34):
        height = roof_height(x)
        beam(span, (x, 0.045, height), (x, ROOF_DEPTH, height), 0.069, "Frame mount")
    eave, shoulder = ROOF_PROFILE[-1]
    for x in (-eave, eave):
        beam(span, (x, 0.045, shoulder - 0.57), (x, 1.32, shoulder), 0.08, "Frame mount")
    return span


def make_roof_glazing():
    panes = ModelPart("RoofGlazing", None)
    # Leave the lower slopes and a gap between the panes open.
    for left, right, front, back in (
        (0.32, 1.32, 0.34, 1.96), (1.43, 2.25, 0.90, 1.96), (-1.93, -1.03, 1.07, 1.96),
    ):
        points = [
            (x, y, roof_height(x) + 0.047)
            for x, y in ((left, front), (right, front), (right, back), (left, back))
        ]
        panes.add(points, [(0, 1, 2, 3)], GLASS)
        for a, b in zip(points, points[1:] + points[:1]):
            beam(panes, a, b, 0.042, "Frame enamel")
    return panes


def make_roof_vent():
    vent = ModelPart("RoofVent", None)

    def on_slope(x, y, lift):
        return x, y, lift - x * INNER_SLOPE

    rim = [on_slope(x, y, 0.098) for x, y in (
        (-0.59, -0.58), (0.59, -0.58), (0.59, 0.58), (-0.59, 0.58),
    )]
    for a, b in zip(rim, rim[1:] + rim[:1]):
        beam(vent, a, b, 0.085, "Frame mount")
    louvers = []
    half_span = hypot(0.54, 0.54 * INNER_SLOPE)
    for i, y in enumerate((-0.39, -0.20, -0.01, 0.18, 0.37), start=1):
        origin = on_slope(0, y, LOUVER_LIFT)
        leaf = ModelPart(f"RoofLouver{i}", None, origin)
        box(leaf, origin, (2 * half_span, 0.176, 0.021), "Vent louver")
        box(leaf, (0, y + 0.067, origin[2] + 0.013),
            (2 * half_span - 0.022, 0.028, 0.022), "Frame enamel")
        beam(leaf, (-half_span - 0.047, y, origin[2]), (half_span + 0.047, y, origin[2]),
             0.028, "Frame mount")
        for x in (-0.577, 0.577):
            beam(vent, on_slope(x, y, 0.105), on_slope(x, y, LOUVER_LIFT), 0.044, "Frame mount")
        louvers.append(leaf)
    return vent, louvers
