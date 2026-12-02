"""Build Verdant's greenhouse scenery modules with Blender 4.5 LTS."""

from math import cos, pi, sin
from pathlib import Path
import sys

import bpy
from mathutils import Vector

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[1] / "game/public/assets/prototype3d"
sys.path.insert(0, str(SOURCE))
from build_thorna import ModelPart, material
from build_verdant_maintenance import (
    make_cable_tray, make_junction_cabinet, make_service_support,
)
from build_verdant_climate import CLIMATE_PALETTE, make_circulation_fan, make_climate_sensor
from build_verdant_crossing import (
    CROSSING_PALETTE, make_crossing_deck, make_crossing_rail, make_crossing_step,
)
from build_verdant_entry import ENTRY_PALETTE, make_service_canopy, make_service_marker
from build_verdant_flowers import FLOWER_PALETTE, make_ivory_rosette, make_verdant_spire
from build_verdant_grow_station import (
    GROW_STATION_PALETTE, make_grow_lamp, make_grow_rail, make_hanging_planter,
)
from build_verdant_inspection import (
    INSPECTION_PALETTE, make_inspection_desk, make_inspection_scope, make_specimen_tray,
)
from build_verdant_nursery import (
    NURSERY_PALETTE, make_nursery_cart, make_nursery_rack, make_potting_bench,
)
from build_verdant_roof import (
    ROOF_PALETTE, ROOF_PROFILE, VENT_SLOPE_ANGLE, finish_roof_materials,
    make_roof_glazing, make_roof_span, make_roof_vent,
)
from build_verdant_service import SERVICE_PALETTE, make_service_cabinet, make_service_gate, make_service_lamp
from build_verdant_trellis import (
    TRELLIS_PALETTE, make_trellis_planter, make_trellis_screen, make_trellis_vine,
)
from build_verdant_understory import (
    UNDERSTORY_PALETTE, make_broadleaf_cluster, make_fern_cluster, make_groundcover_patch,
)
from build_verdant_walkway import (
    WALKWAY_PALETTE, make_service_guardrail, make_service_slab, make_supply_case,
)
from build_verdant_wall import make_wall_brace, make_wall_glazing, make_wall_kickplate
from build_verdant_wash_station import (
    WASH_PALETTE, make_hose_reel, make_wash_station, make_wash_tray,
)


PALETTE = {
    **SERVICE_PALETTE,
    **NURSERY_PALETTE,
    **WALKWAY_PALETTE,
    **UNDERSTORY_PALETTE,
    **ROOF_PALETTE,
    **GROW_STATION_PALETTE,
    **FLOWER_PALETTE,
    **CROSSING_PALETTE,
    **CLIMATE_PALETTE,
    **INSPECTION_PALETTE,
    **TRELLIS_PALETTE,
    **WASH_PALETTE,
    **ENTRY_PALETTE,
    "Bark": ("3C4031", 0.94, 0.0, 0.0),
    "Canopy shadow": ("29483B", 0.93, 0.0, 0.0),
    "Canopy leaf": ("477256", 0.90, 0.0, 0.0),
    "Young leaves": ("648050", 0.82, 0.0, 0.0),
    "Vine stem": ("48593A", 0.93, 0.0, 0.0),
    "Frame enamel": ("51655F", 0.77, 0.36, 0.0),
    "Frame mount": ("364842", 0.86, 0.28, 0.0),
    "Weathered glazing": ("4D7269", 0.53, 0.16, 0.0),
    "Nursery enamel": ("557B6D", 0.76, 0.25, 0.0),
    "Nursery rim": ("839985", 0.71, 0.22, 0.0),
    "Potting soil": ("423A2C", 0.99, 0.0, 0.0),
    "Irrigation steel": ("547775", 0.63, 0.37, 0.0),
    "Irrigation fittings": ("82918D", 0.68, 0.42, 0.0),
    "Valve handwheel": ("77AFA5", 0.68, 0.21, 0.0),
    "Rotor blade": ("87AAA2", 0.56, 0.28, 0.0),
    "Pump enamel": ("52776E", 0.68, 0.37, 0.0),
    "Reservoir steel": ("455F58", 0.76, 0.31, 0.0),
    "Sight glass": ("77AE9C", 0.40, 0.10, 0.0),
    "Drain concrete": ("5C685A", 0.90, 0.04, 0.0),
    "Drain water": ("365A53", 0.33, 0.10, 0.0),
    "Tank water": ("37685B", 0.3, 0.12, 0.0),
}


def make_tree():
    tree = ModelPart("CanopyTree", None)
    tree.stem(
        [(0, 0, 0), (0.04, 0.02, 0.65), (-0.14, 0.08, 2.0),
         (0.12, 0.05, 3.65), (0.42, 0.18, 4.85), (0.53, 0.22, 5.27)],
        (0.51, 0.39, 0.32, 0.27, 0.16, 0.07), "Bark", sides=7, section=(1, 0.85),
    )
    for x, y in ((-0.72, -0.56), (0.97, -0.35), (-0.43, 0.72), (0.66, 0.6)):
        tree.stem([(x, y, 0.05), (x * 0.54, y * 0.5, 0.23), (0, 0, 0.72)],
                  (0.06, 0.24, 0.20), "Bark", sides=5)

    # Five offset crowns form a canopy with visible forked branches at the edge.
    crowns = [
        (-1.38, -0.30, 3.96, 1.05, "Canopy shadow"),
        (0.98, -0.52, 4.57, 0.94, "Canopy leaf"),
        (-0.42, 0.65, 4.79, 1.06, "Canopy shadow"),
        (0.48, 0.19, 5.48, 1.14, "Canopy leaf"),
        (0.12, -0.65, 5.10, 0.71, "Young leaves"),
    ]
    for i, (x, y, z, r, mat) in enumerate(crowns):
        tree.stem([(0, 0.07, z - 1.38), (x * 0.56, y * 0.5, z - 0.7), (x, y, z)],
                  (0.18, 0.135, 0.055), "Bark", sides=5)
        tree.stem([(x, y, z - 0.42), (x - 0.12, y, z - 0.13),
                   (x + 0.08, y + 0.06, z + 0.23), (x + 0.21, y + 0.05, z + 0.51)],
                  (r * 0.32, r, r * 0.83, r * 0.37), mat, sides=6,
                  section=(1, 0.82 + 0.07 * (i % 3)), roll=i * 0.39)
    return tree


def make_vine():
    vine = ModelPart("ClimbingVine", None)
    path = [(0, 0, 0), (0.17, -0.13, -0.38), (0.08, -0.24, -0.83),
            (-0.25, -0.24, -1.28), (-0.16, -0.13, -1.78), (0.25, -0.18, -2.25),
            (0.36, -0.17, -2.73), (0.12, -0.05, -3.13)]
    vine.stem(path, (0.105, 0.094, 0.084, 0.078, 0.064, 0.051, 0.041, 0.017),
              "Vine stem", sides=5)
    for i, (x, y, z) in enumerate(path[1:-1]):
        side = -1 if i % 2 else 1
        leaf_size = 1 - i * 0.072
        vine.blade((x, y, z), (x + side * 0.67 * leaf_size, y - 0.19, z - 0.40),
                   0.24 * leaf_size, 0.08, "Canopy leaf", side=(0.28, 0.12, 1))
        vine.blade((x, y, z - 0.12), (x - side * 0.51 * leaf_size, y - 0.15, z - 0.47),
                   0.16 * leaf_size, 0.065, "Young leaves", side=(0.30, 0.25, 1))
    return vine


def make_greenhouse_bay():
    bay = ModelPart("GreenhouseBay", None)

    def beam(start, end, width, surface, depth=1):
        bay.stem([start, end], (width, width), surface, sides=4, section=(depth, 1), roll=pi / 4)

    # The frame faces -Y in Blender. Its posts meet the ground, and each shoulder
    # is at Z=3.75, the anchor height used by the hanging vines.
    structure = [
        (ROOF_PROFILE[0][0], 0, 0),
        *((x, 0, height) for x, height in ROOF_PROFILE),
        (ROOF_PROFILE[-1][0], 0, 0),
    ]
    for a, b in zip(structure, structure[1:]):
        beam(a, b, 0.17, "Frame enamel")
    beam((-3.05, 0.03, 3.75), (3.05, 0.03, 3.75), 0.105, "Frame enamel")
    beam((-3.05, 0.07, 0.75), (3.05, 0.07, 0.75), 0.108, "Frame mount")
    beam((0, 0.07, 3.75), (0, 0.07, 5.75), 0.10, "Frame mount")
    for side in (-1, 1):
        x = 3.1 * side
        beam((x, 0, 0), (x, 0, 0.35), 0.38, "Frame mount")
        beam((x, 0.0, 2.62), (2.26 * side, 0.03, 3.75), 0.095, "Frame mount")
        beam((x, 0.0, 3.50), (x, 0.0, 3.91), 0.26, "Frame mount")

    # A small shard on one roof slope suggests the original glazing and leaves the bays open.
    bay.plate_front([(-2.43, 4.68), (-0.24, 5.68), (-0.42, 5.17),
                     (-1.29, 4.75), (-1.22, 4.52)], 0.06, 0.035,
                    "Weathered glazing", bevel=0.96)
    return bay


def make_seedling_bed(planted=True):
    bed = ModelPart("SeedlingBed" if planted else "SeedlingTrough", None)

    def rim(x, y, z):
        cut = 0.11
        return [(-x + cut, -y, z), (x - cut, -y, z), (x, -y + cut, z), (x, y - cut, z),
                (x - cut, y, z), (-x + cut, y, z), (-x, y - cut, z), (-x, -y + cut, z)]

    # The top ring folds inward into the soil instead of covering the planter with a lid.
    vertices = (rim(1.12, 0.38, 0.52) + rim(1.26, 0.52, 0.97)
                + rim(1.14, 0.41, 0.97) + rim(1.07, 0.35, 0.81))
    faces = [tuple(reversed(range(8)))]
    surfaces = ["Frame mount"]
    for band, surface in enumerate(("Nursery enamel", "Nursery rim", "Nursery enamel")):
        low = band * 8
        faces.extend((low + i, low + (i + 1) % 8, low + (i + 1) % 8 + 8, low + i + 8)
                     for i in range(8))
        surfaces.extend([surface] * 8)
    faces.append(tuple(range(24, 32)))
    surfaces.append("Potting soil")
    bed.add(vertices, faces, "Nursery enamel")
    bed.face_materials[:] = surfaces

    for x in (-0.85, 0.85):
        for y in (-0.30, 0.30):
            bed.stem([(x, y, 0), (x, y, 0.57)], (0.15, 0.11),
                     "Frame mount", sides=4, roll=pi / 4)
        bed.stem([(x, -0.39, 0.68), (x, -0.46, 0.87)], (0.10, 0.08),
                 "Nursery rim", sides=4, section=(0.8, 1.8), roll=pi / 4)

    if not planted:
        return bed

    for i, (x, y) in enumerate(((-0.79, -0.15), (-0.52, 0.20), (-0.12, -0.11),
                                (0.24, 0.18), (0.57, -0.15), (0.79, 0.14))):
        tip = (x + 0.035, y, 1.16 + 0.067 * (i % 3))
        bed.stem([(x, y, 0.80), tip], (0.035, 0.018), "Vine stem", sides=4)
        for j in range(3):
            angle = i * 1.7 + j * 2 * pi / 3
            dx, dy = cos(angle), sin(angle)
            bed.blade(tip, (tip[0] + dx * 0.23, tip[1] + dy * 0.23, tip[2] + 0.13),
                      0.113, 0.055, "Young leaves" if j == 0 else "Canopy leaf", side=(-dy, dx, 0))
    return bed


def make_irrigation_pipe():
    pipe = ModelPart("IrrigationPipe", None)
    pipe.stem([(-1.6, 0, 0.91), (1.6, 0, 0.91)], (0.12, 0.12), "Irrigation steel", sides=8)
    for side in (-1, 1):
        pipe.stem([(side * 1.46, 0, 0.91), (side * 1.59, 0, 0.91)],
                  (0.166, 0.166), "Irrigation fittings", sides=8)
        x = side * 0.94
        pipe.stem([(x, 0, 0), (x, 0, 0.16), (x, 0, 0.82)],
                  (0.18, 0.10, 0.082), "Frame mount", sides=6)
        pipe.stem([(x, 0, 0.91), (x, -0.24, 1.11), (x, -0.43, 1.065)],
                  (0.075, 0.057, 0.050), "Irrigation fittings", sides=6)
    return pipe


def make_water_valve():
    valve = ModelPart("WaterValve", None)
    valve.stem([(-0.52, 0, 0.91), (-0.28, 0, 0.91), (0.28, 0, 0.91), (0.52, 0, 0.91)],
               (0.12, 0.245, 0.245, 0.12), "Irrigation steel", sides=8)
    valve.stem([(0, 0, 0), (0, 0, 0.22), (0, 0, 0.85), (0, 0, 1.33)],
               (0.27, 0.16, 0.12, 0.13), "Frame mount", sides=8)
    valve.stem([(0, 0, 1.31), (0, -0.26, 1.52)], (0.11, 0.098), "Irrigation fittings", sides=8)

    # Face the open handwheel toward the player-facing side of the module.
    center = Vector((0, -0.29, 1.52))
    wheel = ModelPart("ValveHandwheel", None, center)
    rim = []
    for step in range(12):
        angle = step * 2 * pi / 12
        rim.append(center + Vector((cos(angle) * 0.34, 0, sin(angle) * 0.34)))
    vertices = []
    for radius, depth in ((1, -0.039), (0.76, -0.039), (1, 0.039), (0.76, 0.039)):
        vertices.extend(center + (p - center) * radius + Vector((0, depth, 0)) for p in rim)
    faces = []
    for i in range(12):
        j = (i + 1) % 12
        faces.extend(((i, j, j + 12, i + 12), (i + 24, i + 36, j + 36, j + 24),
                      (i, i + 24, j + 24, j), (i + 12, j + 12, j + 36, i + 36)))
    wheel.add(vertices, faces, "Valve handwheel")
    for i in (0, 4, 8):
        wheel.stem([center, rim[i]], (0.049, 0.036), "Valve handwheel", sides=4, roll=pi / 4)
    wheel.stem([rim[4] + Vector((0, -0.048, 0)), rim[4]], (0.042, 0.042),
               "Irrigation fittings", sides=6)
    return valve, wheel


def make_water_pump():
    pump = ModelPart("WaterPump", None)
    # The horizontal outlet meets the existing irrigation pipe at X=0.80, Z=0.91.
    pump.stem([(-0.80, 0, 0.91), (0.80, 0, 0.91)], (0.12, 0.12),
              "Irrigation steel", sides=8)
    for side in (-1, 1):
        pump.stem([(0.65 * side, 0, 0.91), (0.79 * side, 0, 0.91)],
                  (0.17, 0.17), "Irrigation fittings", sides=8)
        pump.stem([(0.43 * side, 0, 0), (0.43 * side, 0, 0.25)], (0.43, 0.38),
                  "Frame mount", sides=4, roll=pi / 4)
        pump.stem([(0.28 * side, 0, 0.22), (0.28 * side, 0, 0.74)], (0.16, 0.17),
                  "Frame mount", sides=4, roll=pi / 4)
    pump.stem([(0, 0.61, 0.91), (0, 0.45, 0.91), (0, 0.08, 0.91), (0, -0.25, 0.91)],
              (0.29, 0.36, 0.36, 0.31), "Pump enamel", sides=10)
    for y in (0.43, 0.31, 0.19):
        pump.stem([(0, y - 0.025, 0.91), (0, y + 0.025, 0.91)], (0.39, 0.39),
                  "Frame mount", sides=10)
    pump.stem([(0, -0.24, 0.91), (0, -0.36, 0.91), (0, -0.41, 0.91)],
              (0.30, 0.27, 0.21), "Irrigation fittings", sides=10)
    pump.stem([(0, -0.415, 0.91), (0, -0.40, 0.91)], (0.16, 0.16),
              "Frame mount", sides=10)
    for z in (0.86, 0.96):
        pump.stem([(-0.15, -0.49, z), (0.15, -0.49, z)], (0.011, 0.011),
                  "Frame mount", sides=4, roll=pi / 4)
    pump.stem([(0, 0.18, 1.14), (0, 0.18, 1.40)], (0.21, 0.20),
              "Frame mount", sides=4, roll=pi / 4)
    rotor_center = (0, -0.445, 0.91)
    rotor = ModelPart("PumpRotor", None, rotor_center)
    for i in range(4):
        angle = i * pi / 2
        blade = [(r * cos(angle + offset), 0.91 + r * sin(angle + offset))
                 for r, offset in ((0.042, 0), (0.145, -0.21), (0.166, 0.16), (0.065, 0.59))]
        rotor.plate_front(blade, -0.462, 0.03, "Sight glass" if i == 0 else "Rotor blade")
    rotor.stem([(0, -0.468, 0.91), (0, -0.433, 0.91)], (0.048, 0.055),
               "Irrigation fittings", sides=8)
    return pump, rotor


def make_water_tank():
    tank = ModelPart("WaterTank", None)
    tank.stem([(0, 0, 0.36), (0, 0, 0.53), (0, 0, 0.77)], (0.59, 0.83, 0.91),
              "Reservoir steel", sides=12)
    sides = 12

    def ring(radius, height):
        return [(radius * cos(i * 2 * pi / sides), radius * sin(i * 2 * pi / sides), height)
                for i in range(sides)]

    # Roll the upper rim inward into the basin so the returning water is visible from above.
    sections = ((0.91, 0.77), (0.91, 2.25), (0.84, 2.49), (0.75, 2.49), (0.75, 2.05))
    vertices = [vertex for radius, height in sections for vertex in ring(radius, height)]
    faces = [tuple(reversed(range(sides)))]
    for band in range(len(sections) - 1):
        start = band * sides
        for i in range(sides):
            j = (i + 1) % sides
            faces.append((start + i, start + j, start + sides + j, start + sides + i))
    inner = (len(sections) - 1) * sides
    faces.append(tuple(range(inner, inner + sides)))
    tank.add(vertices, faces, "Reservoir steel")
    tank.add(ring(0.75, 2.32), [tuple(range(sides))], "Tank water")
    for z in (0.76, 2.15):
        tank.stem([(0, 0, z - 0.055), (0, 0, z + 0.055)], (0.938, 0.938),
                  "Irrigation steel", sides=12)
    for x in (-0.45, 0.45):
        for y in (-0.42, 0.42):
            tank.stem([(x, y, 0), (x, y, 0.59)], (0.16, 0.13),
                      "Frame mount", sides=4, roll=pi / 4)
    tank.stem([(0.65, 0, 0.91), (1.55, 0, 0.91)], (0.12, 0.12),
              "Irrigation steel", sides=8)
    tank.stem([(1.39, 0, 0.91), (1.54, 0, 0.91)], (0.17, 0.17),
              "Irrigation fittings", sides=8)

    # Recessed sight glass and gauge marks on the forward-facing side of the tank.
    tank.plate_front([(-0.16, 0.96), (0.16, 0.96), (0.16, 1.99), (-0.16, 1.99)],
                     -0.97, 0.16, "Frame mount")
    tank.plate_front([(-0.09, 1.03), (0.035, 1.03), (0.035, 1.91), (-0.09, 1.91)],
                     -0.991, 0.038, "Sight glass", bevel=0.91)
    for z in (1.18, 1.40, 1.62, 1.84):
        tank.stem([(0.068, -0.971, z), (0.125, -0.971, z)], (0.017, 0.017),
                  "Irrigation fittings", sides=4)
    return tank


def make_drain_channel():
    drain = ModelPart("DrainChannel", None)
    # Extrude a U-shaped section. The channel ends meet at X=±1.40 between instances.
    profile = [(-0.44, 0), (0.44, 0), (0.44, 0.32), (0.36, 0.32),
               (0.27, 0.095), (-0.27, 0.095), (-0.36, 0.32), (-0.44, 0.32)]
    vertices = [(x, y, z) for x in (-1.40, 1.40) for y, z in profile]
    faces = [tuple(reversed(range(8))), tuple(range(8, 16))]
    faces.extend((i, (i + 1) % 8, (i + 1) % 8 + 8, i + 8) for i in range(8))
    drain.add(vertices, faces, "Drain concrete")
    drain.add([(-1.40, -0.30, 0.176), (1.40, -0.30, 0.176),
               (1.40, 0.30, 0.176), (-1.40, 0.30, 0.176)], [(0, 1, 2, 3)], "Drain water")
    for x in (-1.23, -1.09, -0.95, 1.09, 1.23):
        drain.stem([(x, -0.37, 0.29), (x, 0.37, 0.29)], (0.044, 0.044),
                   "Frame mount", sides=4, roll=pi / 4)
    return drain


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    materials = {name: material(name, *params) for name, params in PALETTE.items()}
    finish_roof_materials(materials)
    valve, wheel = make_water_valve()
    pump, rotor = make_water_pump()
    gate, leaves = make_service_gate()
    fan, fan_rotor = make_circulation_fan()
    vent, louvers = make_roof_vent()
    animated_parts = {
        valve.name: (wheel,), pump.name: (rotor,), gate.name: leaves, fan.name: (fan_rotor,),
        vent.name: louvers,
    }
    for part, location in (
        (make_tree(), (-6.8, 0, 0)),
        (make_vine(), (-3.6, -0.45, 3.75)),
        (make_greenhouse_bay(), (1.0, 0, 0)),
        (make_seedling_bed(), (-5.7, -3.4, 0)),
        (make_irrigation_pipe(), (-2.05, -3.4, 0)),
        (valve, (0.15, -3.4, 0)),
        (pump, (2.05, -3.4, 0)),
        (make_water_tank(), (4.35, -3.4, 0)),
        (make_drain_channel(), (0.0, -5.65, 0)),
        (gate, (5.30, -6.55, 0)),
        (make_service_cabinet(), (1.95, -6.55, 0)),
        (make_service_lamp(), (0.9, -6.55, 0)),
        (make_potting_bench(), (-4.7, -6.85, 0)),
        (make_nursery_rack(), (-7.0, -6.9, 0)),
        (make_nursery_cart(), (-2.0, -6.9, 0)),
        (make_service_slab(), (-4.7, -10.1, 0)),
        (make_service_guardrail(), (-0.8, -10.1, 0)),
        (make_supply_case(), (1.95, -10.1, 0)),
        (make_fern_cluster(), (-6.8, -13.0, 0)),
        (make_broadleaf_cluster(), (-4.0, -13.0, 0)),
        (make_groundcover_patch(), (-1.0, -13.0, 0)),
        (make_roof_span(), (6.2, 2.2, 0)),
        (make_roof_glazing(), (6.2, 5.4, 0)),
        (vent, (7.9, -10.3, 0.4)),
        (make_wall_glazing(), (-3.5, 4.9, 0)),
        (make_wall_kickplate(), (-2.0, 7.1, 0)),
        (make_wall_brace(), (0.0, 4.9, 0)),
        (make_grow_rail(), (4.9, 4.9, 3.75)),
        (make_grow_lamp(), (4.2, 3.45, 3.59)),
        (make_hanging_planter(), (5.95, 3.45, 3.59)),
        (make_seedling_bed(planted=False), (0.35, 9.7, 0)),
        (make_ivory_rosette(), (-1.5, 10.1, 0)),
        (make_verdant_spire(), (2.1, 10.1, 0)),
        (make_crossing_deck(), (4.3, 9.9, 0)),
        (make_crossing_step(), (4.3, 8.62, 0)),
        (make_crossing_rail(), (5.65, 9.9, 0)),
        (fan, (-4.35, 7.1, 3.75)),
        (make_climate_sensor(), (-6.0, 7.1, 2.05)),
        (make_inspection_desk(), (-5.4, 9.65, 0)),
        (make_inspection_scope(), (-6.95, 9.65, 0)),
        (make_specimen_tray(), (-7.3, 8.7, 0)),
        (make_trellis_planter(), (-5.4, 12.1, 0)),
        (make_trellis_screen(), (-2.7, 11.8, 0)),
        (make_trellis_vine(), (-0.25, 12.1, 0)),
        (make_wash_station(), (3.2, 12.3, 0)),
        (make_hose_reel(), (4.9, 12.3, 0.63)),
        (make_wash_tray(), (6.1, 12.3, 0)),
        (make_service_canopy(), (3.2, 15.45, 2.0)),
        (make_service_marker(), (5.45, 15.4, 1.2)),
        (make_cable_tray(), (-4.7, -16.0, 0.72)),
        (make_junction_cabinet(), (-1.4, -15.5, 0)),
        (make_service_support(), (-6.4, -16.0, 0)),
    ):
        root = part.create(materials)
        root.location = location
        for moving in animated_parts.get(part.name, ()):
            moving.parent = root
            child = moving.create(materials)
            child.location = moving.origin
            if part is vent:
                child.rotation_euler.y = VENT_SLOPE_ANGLE

    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                view = area.spaces.active
                view.region_3d.view_location = (-1.65, -4.65, 2.55)
                view.region_3d.view_rotation = Vector((-3, 8, -3)).to_track_quat("-Z", "Y")
                view.region_3d.view_distance = 21
                view.shading.color_type = "MATERIAL"

    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE / "verdant-scenery.blend"), compress=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUTPUT / "verdant-scenery.glb"), export_format="GLB", export_yup=True,
        export_animations=False,
    )


if __name__ == "__main__":
    build()
