"""Ground-level service walkway props, authored Z-up in Blender."""

from build_thorna import ModelPart
from build_verdant_service import box


WALKWAY_PALETTE = {
    "Service paving": ("4B5C53", 0.94, 0.06, 0.0),
    "Service paving seam": ("627169", 0.92, 0.15, 0.0),
    "Supply enamel": ("6F7760", 0.79, 0.18, 0.0),
}


def make_service_slab():
    slab = ModelPart("ServiceSlab", None)
    box(slab, (0, 0, 0.039), (2.90, 3.60, 0.078), "Service chassis")
    box(slab, (0, 0, 0.085), (2.81, 3.51, 0.030), "Service paving")
    # A narrow plate on each edge leaves the full center clear for the cart.
    for side in (-1, 1):
        x = side * 1.30
        box(slab, (x, 0, 0.102), (0.08, 3.40, 0.004), "Service paving seam")
        for y in (-1.46, 1.46):
            box(slab, (x, y, 0.105), (0.055, 0.066, 0.004), "Service chassis")
    return slab


def make_service_guardrail():
    rail = ModelPart("ServiceGuardrail", None)
    for x in (-1.56, 1.56):
        box(rail, (x, 0, 0.035), (0.22, 0.20, 0.070), "Service chassis")
        box(rail, (x, 0, 0.405), (0.105, 0.10, 0.79), "Service enamel")
        box(rail, (x, 0, 0.775), (0.141, 0.135, 0.077), "Service trim")
    box(rail, (0, 0, 0.755), (3.48, 0.088, 0.105), "Service trim")
    box(rail, (0, 0, 0.386), (3.19, 0.061, 0.071), "Service chassis")
    return rail


def make_supply_case():
    case = ModelPart("SupplyCase", None)
    for x in (-0.37, 0.37):
        box(case, (x, 0, 0.040), (0.16, 0.68, 0.08), "Service chassis")
    case.plate_front(
        [(-0.45, 0.082), (0.45, 0.082), (0.51, 0.16), (0.51, 0.47),
         (0.43, 0.54), (-0.43, 0.54), (-0.51, 0.47), (-0.51, 0.16)],
        -0.35, 0.70, "Supply enamel", bevel=0.92,
    )
    box(case, (0, 0, 0.539), (1.07, 0.75, 0.094), "Service chassis")
    box(case, (0, 0, 0.597), (0.97, 0.66, 0.039), "Supply enamel")
    for x in (-0.32, 0.32):
        box(case, (x, 0, 0.619), (0.065, 0.60, 0.030), "Service trim")
        box(case, (x, -0.361, 0.462), (0.093, 0.044, 0.16), "Service trim")
    box(case, (-0.11, -0.358, 0.344), (0.29, 0.023, 0.095), "Service recess")
    box(case, (-0.11, -0.379, 0.366), (0.23, 0.043, 0.038), "Service trim")
    box(case, (0.16, -0.355, 0.238), (0.18, 0.022, 0.078), "Nursery label")
    return case
