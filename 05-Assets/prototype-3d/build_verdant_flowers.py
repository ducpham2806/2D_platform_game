"""Flowering nursery plants for Verdant. Origins are at soil level (Z-up)."""

from math import cos, sin, tau

from build_thorna import ModelPart


FLOWER_PALETTE = {
    "Rosette ivory": ("D9DAC1", 0.87, 0.0, 0.0),
    "Rosette shade": ("A4B59B", 0.88, 0.0, 0.0),
    "Rosette center": ("7B8661", 0.88, 0.0, 0.0),
    "Spire silver": ("B5C7BC", 0.86, 0.0, 0.0),
    "Spire teal": ("789F93", 0.87, 0.0, 0.0),
}


def make_ivory_rosette():
    plant = ModelPart("IvoryRosette", None)
    crown = (0.065, -0.025, 0.64)
    plant.stem([(0, 0, 0), (0.025, 0.024, 0.35), crown],
               (0.038, 0.030, 0.020), "Vine stem", sides=5)
    for i, angle in enumerate((0.2, 2.46, 4.53)):
        dx, dy = cos(angle), sin(angle)
        plant.blade((0.025, 0.016, 0.17 + i * 0.06),
                    (dx * 0.25, dy * 0.25, 0.24 + i * 0.053),
                    0.078, 0.035, "Broadleaf face" if i == 1 else "Canopy leaf",
                    side=(-dy, dx, 0.4))
    x, y, z = crown
    # Outer petals curl up, while the inner ring opens into a shallower cup.
    for count, radius, rise, phase, surface in (
        (6, 0.275, 0.102, 0.17, "Rosette ivory"),
        (5, 0.167, 0.132, 0.66, "Rosette shade"),
    ):
        for i in range(count):
            angle = phase + i * tau / count
            dx, dy = cos(angle), sin(angle)
            plant.blade((x + dx * 0.021, y + dy * 0.021, z),
                        (x + dx * radius, y + dy * radius, z + rise),
                        radius * 0.37, radius * 0.20, surface, side=(-dy, dx, 0))
    plant.stem([crown, (x, y, z + 0.078), (x, y, z + 0.10)],
               (0.06, 0.086, 0.057), "Rosette center", sides=7)
    return plant


def make_verdant_spire():
    plant = ModelPart("VerdantSpire", None)
    plant.stem([(0, 0, 0), (-0.014, 0.012, 0.31), (0.021, 0, 0.69), (0.052, 0.02, 0.98)],
               (0.042, 0.035, 0.020, 0.010), "Vine stem", sides=5)
    for sign in (-1, 1):
        plant.blade((0, 0.012, 0.16), (sign * 0.22, sign * 0.07, 0.37),
                    0.087, 0.043, "Canopy leaf", side=(0, 1, 0.30))
    for tier, (x, y, z, reach) in enumerate((
        (0, 0.006, 0.46, 0.162), (0.013, 0.002, 0.59, 0.141),
        (0.024, 0.002, 0.71, 0.110), (0.037, 0.01, 0.823, 0.076),
    )):
        surface = "Spire teal" if tier < 2 else "Spire silver"
        for i in range(3):
            angle = tier * 0.58 + i * tau / 3
            dx, dy = cos(angle), sin(angle)
            plant.blade((x, y, z), (x + dx * reach, y + dy * reach, z + 0.123),
                        reach * 0.48, reach * 0.25, surface, side=(-dy, dx, 0))
    plant.stem([(0.048, 0.016, 0.881), (0.061, 0.022, 0.958),
                (0.076, 0.028, 1.032)], (0.037, 0.051, 0.005), "Spire silver", sides=5)
    return plant
