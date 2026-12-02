"""Plant inspection station fixtures, authored Z-up and facing -Y."""

from math import cos, pi, sin

from build_thorna import ModelPart
from build_verdant_roof import beam
from build_verdant_service import box


INSPECTION_PALETTE = {
    "Inspection enamel": ("799087", 0.76, 0.22, 0.0),
    "Inspection trim": ("A1AE9A", 0.81, 0.17, 0.0),
    "Seed sample": ("9D9479", 0.92, 0.0, 0.0),
}


def make_inspection_desk():
    desk = ModelPart("InspectionDesk", None)
    for x in (-0.89, 0.89):
        for y in (-0.36, 0.36):
            box(desk, (x, y, 0.038), (0.23, 0.22, 0.076), "Service chassis")
            box(desk, (x, y, 0.48), (0.126, 0.12, 0.91), "Frame mount")
        box(desk, (x, 0, 0.49), (0.105, 0.79, 0.074), "Frame enamel")
    beam(desk, (-0.86, 0.36, 0.18), (0.87, 0.36, 0.87), 0.053, "Frame mount")
    box(desk, (0, 0, 0.922), (2.09, 0.91, 0.105), "Service chassis")
    box(desk, (0, 0, 0.982), (2.01, 0.86, 0.036), "Nursery worktop")
    box(desk, (0, 0.42, 1.067), (2.09, 0.08, 0.145), "Inspection enamel")
    box(desk, (-0.59, 0.015, 0.767), (0.73, 0.77, 0.233), "Inspection enamel")
    box(desk, (-0.59, -0.376, 0.766), (0.645, 0.05, 0.175), "Frame mount")
    box(desk, (-0.59, -0.414, 0.799), (0.27, 0.056, 0.035), "Inspection trim")
    return desk


def make_inspection_scope():
    scope = ModelPart("InspectionScope", None)
    box(scope, (0, 0, 0.047), (0.67, 0.55, 0.094), "Service chassis")
    box(scope, (0, 0, 0.097), (0.57, 0.48, 0.026), "Inspection enamel")
    scope.stem([(0, 0.156, 0.13), (0, 0.156, 0.51), (0, 0.105, 0.66),
                (0, -0.055, 0.74)], (0.093, 0.081, 0.076, 0.069),
               "Inspection enamel", sides=6, section=(0.86, 1.15))
    # Downward objective and angled eyepiece form a recognisable microscope silhouette.
    scope.stem([(0, -0.09, 0.43), (0, -0.09, 0.60), (0, -0.09, 0.68)],
               (0.078, 0.115, 0.101), "Inspection trim", sides=9)
    scope.stem([(0, -0.09, 0.398), (0, -0.09, 0.465)],
               (0.055, 0.062), "Service recess", sides=8)
    scope.stem([(0, -0.073, 0.685), (0, -0.235, 0.807), (0, -0.268, 0.832)],
               (0.081, 0.082, 0.092), "Service chassis", sides=9)
    scope.stem([(0, -0.265, 0.83), (0, -0.277, 0.842)],
               (0.062, 0.062), "Sight glass", sides=9)
    box(scope, (0, -0.065, 0.218), (0.39, 0.36, 0.055), "Frame mount")
    box(scope, (0, -0.076, 0.254), (0.216, 0.102, 0.027), "Inspection trim")
    scope.blade((-0.051, -0.08, 0.270), (0.078, -0.061, 0.298),
                0.032, 0.016, "Young leaves", side=(0, 1, 0))
    for side in (-1, 1):
        scope.stem([(side * 0.078, 0.142, 0.499), (side * 0.128, 0.142, 0.499)],
                   (0.069, 0.058), "Service chassis", sides=8)
    return scope


def make_specimen_tray():
    tray = ModelPart("SpecimenTray", None)
    box(tray, (0, 0, 0.041), (0.70, 0.52, 0.082), "Service chassis")
    for x in (-0.326, 0, 0.326):
        box(tray, (x, 0, 0.09), (0.031, 0.50, 0.054), "Inspection trim")
    for y in (-0.244, 0, 0.244):
        box(tray, (0, y, 0.086), (0.621, 0.030, 0.054), "Inspection trim")
    for x, y, angle in ((-0.16, -0.12, 0.2), (0.16, -0.12, 1.1), (0.16, 0.12, -0.4)):
        dx, dy = cos(angle), sin(angle)
        tray.stem([(x - dx * 0.066, y - dy * 0.066, 0.116),
                   (x, y, 0.127), (x + dx * 0.068, y + dy * 0.068, 0.112)],
                  (0.020, 0.045, 0.017), "Seed sample", sides=6, roll=pi / 6)
    return tray
