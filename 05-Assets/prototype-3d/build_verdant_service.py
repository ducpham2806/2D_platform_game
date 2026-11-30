"""Models for the reusable Verdant maintenance entrance, authored Z-up in Blender."""

from build_thorna import ModelPart


SERVICE_PALETTE = {
    "Service chassis": ("354746", 0.79, 0.29, 0.0),
    "Service enamel": ("67877D", 0.73, 0.23, 0.0),
    "Service recess": ("203332", 0.86, 0.19, 0.0),
    "Service trim": ("819D91", 0.74, 0.24, 0.0),
    "Service lens": ("93C7BE", 0.56, 0.07, 0.34),
}


def box(part, center, size, surface):
    x, y, z = center
    w, d, h = (dimension / 2 for dimension in size)
    vertices = [(x + dx, y + dy, z + dz) for dz in (-h, h)
                for dx, dy in ((-w, -d), (w, -d), (w, d), (-w, d))]
    part.add(vertices, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4),
                        (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], surface)


def make_service_gate():
    gate = ModelPart("ServiceGate", None)
    gate.plate_front([(-1.73, 0.14), (1.73, 0.14), (1.73, 2.81),
                      (1.33, 3.24), (-1.33, 3.24), (-1.73, 2.81)],
                     0.02, 0.40, "Service chassis", bevel=0.96)
    gate.plate_front([(-1.38, 0.21), (1.38, 0.21), (1.38, 2.65),
                      (1.09, 2.94), (-1.09, 2.94), (-1.38, 2.65)],
                     -0.05, 0.13, "Service recess", bevel=0.98)
    box(gate, (0, -0.08, 0.08), (3.65, 0.77, 0.16), "Service chassis")
    for side in (-1, 1):
        # Two nested shutter leaves show the split down the middle and the guide tracks.
        panel = [(side * x, z) for x, z in ((0.055, 0.23), (1.30, 0.23),
                 (1.30, 2.61), (1.04, 2.85), (0.055, 2.85))]
        gate.plate_front(panel, -0.16, 0.17, "Service enamel", bevel=0.97)
        box(gate, (side * 1.52, -0.22, 1.48), (0.19, 0.28, 2.61), "Service trim")
        gate.plate_front([(side * x, z) for x, z in ((0.19, 0.81), (1.14, 1.19),
                         (1.14, 1.42), (0.19, 1.06))], -0.21, 0.095, "Service chassis", bevel=0.96)
        box(gate, (side * 0.16, -0.26, 1.44), (0.09, 0.12, 0.36), "Service trim")
    box(gate, (0, -0.18, 2.98), (1.43, 0.33, 0.29), "Service chassis")
    box(gate, (0, -0.36, 2.98), (0.86, 0.04, 0.057), "Service lens")
    return gate


def make_service_cabinet():
    cabinet = ModelPart("ServiceCabinet", None)
    box(cabinet, (0, 0, .11), (1.03, 0.77, 0.22), "Service chassis")
    cabinet.plate_front([(-0.47, 0.19), (0.47, 0.19), (0.47, 1.47),
                         (0.33, 1.68), (-0.47, 1.68)], -0.35, 0.72,
                        "Service enamel", bevel=0.89)
    box(cabinet, (0, -0.36, 1.28), (0.68, 0.095, 0.50), "Service recess")
    box(cabinet, (-0.082, -0.416, 1.32), (0.37, 0.025, 0.25), "Service lens")
    for i in range(3):
        box(cabinet, (0.219, -0.42, 1.184 + i * 0.095), (0.088, 0.042, 0.045), "Service trim")
    for i in range(4):
        box(cabinet, (0, -0.36, 0.48 + i * 0.079), (0.53, 0.038, 0.028), "Service recess")
    box(cabinet, (0.31, -0.385, 0.88), (0.083, 0.085, 0.17), "Service trim")
    return cabinet


def make_service_lamp():
    lamp = ModelPart("ServiceLamp", None)
    box(lamp, (0, 0, 0.07), (0.56, 0.47, 0.14), "Service chassis")
    box(lamp, (0, 0, 0.46), (0.19, 0.21, 0.73), "Service enamel")
    lamp.plate_front([(-0.25, 0.74), (0.25, 0.74), (0.25, 0.99),
                      (0.12, 1.08), (-0.23, 1.08)], -0.30, 0.47,
                     "Service chassis", bevel=0.90)
    box(lamp, (0, -0.311, 0.89), (0.33, 0.035, 0.129), "Service lens")
    for x in (-0.115, 0.115):
        box(lamp, (x, -0.343, 0.89), (0.034, 0.041, 0.149), "Service trim")
    return lamp
