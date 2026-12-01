"""Planter, screen and climbing vine for Verdant, authored Z-up."""

from build_thorna import ModelPart
from build_verdant_roof import beam
from build_verdant_service import box


TRELLIS_PALETTE = {
    "Trellis timber": ("737863", 0.93, 0.0, 0.0),
    "Trellis pod": ("8A9869", 0.79, 0.0, 0.0),
}


def make_trellis_planter():
    planter = ModelPart("TrellisPlanter", None)
    rings = []
    for width, depth, z in ((2.01, .72, .12), (2.25, .84, .49),
                            (2.13, .72, .52), (1.97, .59, .44)):
        x, y, cut = width / 2, depth / 2, 0.105
        rings.extend([
            (-x + cut, -y, z), (x - cut, -y, z), (x, -y + cut, z), (x, y - cut, z),
            (x - cut, y, z), (-x + cut, y, z), (-x, y - cut, z), (-x, -y + cut, z),
        ])
    bands = ("Trellis timber", "Nursery rim", "Trellis timber")
    faces = [tuple(reversed(range(8)))]
    for band in range(len(bands)):
        start = band * 8
        for i in range(8):
            next_corner = (i + 1) % 8
            faces.append((start + i, start + next_corner, start + next_corner + 8, start + i + 8))
    faces.append(tuple(range(24, 32)))
    planter.add(rings, faces, "Trellis timber")
    planter.face_materials[:] = [
        "Service chassis", *(surface for surface in bands for _ in range(8)), "Potting soil",
    ]
    for x in (-0.70, 0.70):
        box(planter, (x, 0, .077), (.24, .62, .154), "Service chassis")
        box(planter, (x, -.387, .31), (.074, .12, .35), "Frame mount")
    return planter


def make_trellis_screen():
    screen = ModelPart("TrellisScreen", None)
    for x in (-.91, .91):
        box(screen, (x, 0, .85), (.105, .12, 1.7), "Frame mount")
        box(screen, (x, 0, 1.712), (.143, .16, .072), "Nursery rim")
    for z in (.25, .62, .99, 1.36, 1.68):
        box(screen, (0, 0, z), (1.78, .061, .060), "Trellis timber")
    for x in (-.61, -.30, 0, .30, .61):
        box(screen, (x, .022, .98), (.041, .043, 1.4), "Frame enamel")
    return screen


def make_trellis_vine():
    vine = ModelPart("TrellisVine", None)
    shoots = (
        ((-.53, 0, 0), (-.66, .042, .38), (-.42, .087, .71),
         (-.43, .097, 1.06), (-.12, .090, 1.39), (.06, .088, 1.65)),
        ((.45, -.02, 0), (.45, .037, .37), (.58, .082, .64),
         (.32, .098, .95), (.45, .093, 1.27), (.71, .086, 1.55)),
    )
    for branch, path in enumerate(shoots):
        vine.stem(path, (.048, .042, .034, .028, .018, .01), "Vine stem", sides=5)
        for i, (x, y, z) in enumerate(path[1:]):
            size = 1 - i * .11
            side = -1 if (i + branch) % 2 else 1
            vine.blade((x, y, z),
                       (x + side * .36 * size, y - .11, z + .20 * size),
                       .112 * size, .045 * size, "Broadleaf face", side=(0, .42, 1))
            vine.blade((x, y, z - .076),
                       (x - side * .23 * size, y - .15, z - .23 * size),
                       .098 * size, .041 * size, "Young leaves", side=(.34, 0, 1))
    for x, y, z in ((-.42, .087, .71), (.32, .098, .95), (.45, .093, 1.27)):
        stalk = (x + .09, y - .19, z - .11)
        beam(vine, (x, y, z), stalk, .019, "Vine stem")
        a, b, c = stalk
        vine.stem([stalk, (a + .013, b - .022, c - .091), (a + .036, b - .035, c - .216),
                   (a + .051, b - .038, c - .27)],
                  (.027, .069, .055, .012), "Trellis pod", sides=7, section=(1, .84))
    return vine
