"""Reusable lower foliage for the Verdant greenhouse, authored Z-up in Blender."""

from math import cos, pi, sin, tau

from build_thorna import ModelPart


UNDERSTORY_PALETTE = {
    "Fern shaded": ("416551", 0.88, 0.0, 0.0),
    "Fern tips": ("628661", 0.84, 0.0, 0.0),
    "Broadleaf shade": ("335E54", 0.83, 0.0, 0.0),
    "Broadleaf face": ("568879", 0.74, 0.0, 0.0),
    "Moss base": ("39483A", 0.95, 0.0, 0.0),
}


def frond(part, angle, reach, height):
    dx, dy = cos(angle), sin(angle)
    side = (-dy, dx)

    def along(t):
        return (dx * reach * t, dy * reach * t, 0.058 + height * sin(pi * 0.79 * t))

    part.stem(
        [along(t) for t in (0, 0.26, 0.52, 0.77, 1)],
        (0.024, 0.025, 0.018, 0.012, 0.006), "Vine stem", sides=4,
    )
    for i, t in enumerate((0.26, 0.42, 0.58, 0.73, 0.86)):
        x, y, z = along(t)
        width = reach * (0.24, 0.28, 0.25, 0.19, 0.11)[i]
        mat = "Fern shaded" if i < 2 else "Fern tips"
        for sign in (-1, 1):
            tip = (
                x + dx * width * 0.46 + sign * side[0] * width,
                y + dy * width * 0.46 + sign * side[1] * width,
                z + width * 0.22,
            )
            part.blade((x, y, z), tip, width * 0.20, width * 0.065, mat, side=(dx, dy, 0))


def make_fern_cluster():
    fern = ModelPart("FernCluster", None)
    fern.stem([(0, 0, 0), (0, 0, 0.06)], (0.21, 0.14), "Moss base", sides=6)
    fronds = (
        (0.10, 0.89, 0.50), (1.13, 1.01, 0.62), (2.17, 0.75, 0.78),
        (3.28, 1.12, 0.62), (4.44, 0.85, 0.69), (5.56, 1.02, 0.57),
    )
    for angle, reach, height in fronds:
        frond(fern, angle, reach, height)
    return fern


def make_broadleaf_cluster():
    plant = ModelPart("BroadleafCluster", None)
    plant.stem([(0, 0, 0), (0, 0, 0.095)], (0.27, 0.19), "Moss base", sides=7)
    leaves = (
        (0.13, 0.64, 0.87, 0.22), (1.03, 0.84, 1.30, 0.27),
        (2.19, 0.66, 1.52, 0.30), (3.33, 1.03, 0.97, 0.26),
        (4.29, 0.92, 1.18, 0.24), (5.58, 0.63, 0.68, 0.25),
    )
    for i, (angle, reach, height, width) in enumerate(leaves):
        dx, dy = cos(angle), sin(angle)
        base = (0.07 * dx, 0.07 * dy, 0.08)
        hinge = (0.39 * reach * dx, 0.39 * reach * dy, height - 0.22)
        plant.stem(
            [base, (hinge[0] * 0.46, hinge[1] * 0.46, hinge[2] * 0.48), hinge],
            (0.038, 0.029, 0.018), "Vine stem", sides=5,
        )
        tip = (reach * dx, reach * dy, height + (0.12 if i < 3 else -0.08))
        mat = "Broadleaf face" if i < 3 else "Broadleaf shade"
        plant.blade(hinge, tip, width, 0.064, mat, side=(-dy, dx, 0))
    return plant


def make_groundcover_patch():
    patch = ModelPart("GroundcoverPatch", None)
    clumps = ((-0.49, -0.22), (-0.28, 0.26), (0.08, -0.30), (0.30, 0.10), (0.63, 0.17))
    for i, (x, y) in enumerate(clumps):
        patch.stem(
            [(x, y, 0), (x, y, 0.10)],
            (0.30, 0.20), "Moss base", sides=5, section=(1, 0.83), roll=i * 0.39,
        )
        for j in range(3):
            angle = j * tau / 3 + i * 1.83
            dx, dy = cos(angle), sin(angle)
            base = (x + dx * 0.04, y + dy * 0.04, 0.08)
            tip = (x + dx * 0.26, y + dy * 0.26, 0.24 + (i + j) % 3 * 0.042)
            mat = "Fern tips" if (i + j) % 3 == 0 else "Fern shaded"
            patch.blade(base, tip, 0.082, 0.033, mat, side=(-dy, dx, 0))
    return patch
