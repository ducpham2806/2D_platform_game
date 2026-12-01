"""Modular service crossings over Verdant's drains. Blender +Z up, -Y forward."""

from build_thorna import ModelPart
from build_verdant_service import box


CROSSING_PALETTE = {
    "Crossing grating": ("6C8178", 0.82, 0.24, 0.0),
    "Crossing tread": ("748174", 0.88, 0.17, 0.0),
}

DECK_TOP = 0.422


def make_crossing_deck():
    deck = ModelPart("CrossingDeck", None)
    # Four feet sit beyond the lips of the concrete channel.
    for x in (-0.59, 0.59):
        for y in (-0.60, 0.60):
            box(deck, (x, y, 0.042), (0.24, 0.21, 0.084), "Service chassis")
            box(deck, (x, y, 0.215), (0.132, 0.13, 0.31), "Frame mount")
        box(deck, (x, 0, DECK_TOP - 0.039), (0.105, 1.50, 0.078), "Frame enamel")

    # Open slots expose the water below, with two stiffeners under the grating.
    tread_top = DECK_TOP - 0.006
    for x in (-0.22, 0.22):
        box(deck, (x, 0, 0.369), (0.047, 1.37, 0.034), "Frame mount")
    for i in range(-5, 6):
        box(deck, (0, i * 0.115, tread_top - 0.018), (1.09, 0.058, 0.036),
            "Crossing grating")
    for y in (-0.695, 0.695):
        box(deck, (0, y, tread_top - 0.030), (1.27, 0.117, 0.060), "Crossing tread")
    return deck


def make_crossing_step():
    step = ModelPart("CrossingStep", None)
    # The upper tread faces the bridge (+Y in the authoring scene).
    box(step, (0, -0.020, 0.070), (1.27, 0.438, 0.14), "Service chassis")
    box(step, (0, 0.083, 0.176), (1.24, 0.241, 0.352), "Frame enamel")
    box(step, (0, 0.083, 0.352), (1.28, 0.24, 0.036), "Crossing tread")
    box(step, (0, -0.151, 0.154), (1.28, 0.164, 0.058), "Crossing tread")
    for y, z in ((0.035, 0.371), (0.13, 0.371), (-0.193, 0.184)):
        box(step, (0, y, z), (1.10, 0.024, 0.012), "Frame mount")
    return step


def make_crossing_rail():
    rail = ModelPart("CrossingRail", None)
    for y in (-0.525, 0.525):
        box(rail, (0, y, 0.027), (0.135, 0.17, 0.054), "Service chassis")
        box(rail, (0, y, 0.318), (0.076, 0.079, 0.59), "Frame enamel")
    box(rail, (0, 0, 0.602), (0.097, 1.23, 0.078), "Crossing tread")
    box(rail, (0, 0, 0.315), (0.054, 1.05, 0.063), "Frame enamel")
    return rail
