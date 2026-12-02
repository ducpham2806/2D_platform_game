"""Exterior service entrance fixtures for Verdant, in Blender Z-up."""

from build_thorna import ModelPart
from build_verdant_roof import beam
from build_verdant_service import box


ENTRY_PALETTE = {
    "Canopy sheet": ("73857C", 0.80, 0.30, 0.0),
    "Canopy seam": ("8B9A8B", 0.76, 0.24, 0.0),
}


def make_service_canopy():
    canopy = ModelPart("ServiceCanopy", None)
    # Brackets meet the fixed frame above the sliding leaves.
    for x in (-1.33, 1.33):
        box(canopy, (x, -0.010, 0.03), (0.23, 0.16, 0.66), "Service chassis")
        beam(canopy, (x, -0.05, 0.47), (x, -1.10, 0.34), 0.089, "Frame mount")
        beam(canopy, (x, -0.052, -0.24), (x, -0.77, 0.26), 0.058, "Frame enamel")
    rear, front = -0.03, -1.13
    high, low = 0.485, 0.352
    width, thickness = 1.59, 0.046
    profile = [(rear, high - thickness), (front, low - thickness), (front, low), (rear, high)]
    vertices = [(x, y, z) for x in (-width, width) for y, z in profile]
    canopy.add(vertices, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4),
                          (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], "Canopy sheet")
    for x in (-1.50, -0.90, -0.30, 0.30, 0.90, 1.50):
        beam(canopy, (x, rear - 0.024, high + 0.02), (x, front + 0.04, low + 0.02),
             0.036, "Canopy seam")
    box(canopy, (0, rear + 0.035, high - 0.047), (3.20, 0.106, 0.17), "Frame enamel")
    # The open lip along the forward edge reads as a small gutter.
    box(canopy, (0, -1.17, 0.300), (3.31, 0.15, 0.066), "Frame mount")
    box(canopy, (0, -1.235, 0.349), (3.31, 0.033, 0.115), "Inspection enamel")
    for x in (-1.62, 1.62):
        box(canopy, (x, -1.17, 0.327), (0.06, 0.15, 0.12), "Frame mount")
    return canopy


def make_service_marker():
    marker = ModelPart("ServiceMarker", None)
    outline = [(-0.30, -0.13), (0.30, -0.13), (0.30, 0.075), (0.24, 0.145),
               (-0.25, 0.145), (-0.30, 0.093)]
    marker.plate_front(outline, -0.068, 0.13, "Service chassis", bevel=0.95)
    # Raised symbol for the service entry, pointing toward the opening.
    arrow = [(-0.214, 0.011), (-0.115, 0.090), (-0.115, 0.038),
             (0.055, 0.038), (0.055, -0.016), (-0.115, -0.016), (-0.115, -0.066)]
    marker.plate_front(arrow, -0.083, 0.016, "Inspection trim", bevel=0.94)
    for x in (0.127, 0.193):
        box(marker, (x, -0.077, 0.011), (0.023, 0.020, 0.098), "Service trim")
    return marker
