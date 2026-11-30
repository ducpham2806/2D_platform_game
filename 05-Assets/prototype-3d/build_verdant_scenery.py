"""Build Verdant's tree, hanging vine and greenhouse bay with Blender 4.5 LTS."""

from math import pi
from pathlib import Path
import sys

import bpy
from mathutils import Vector

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[1] / "game/public/assets/prototype3d"
sys.path.insert(0, str(SOURCE))
from build_thorna import ModelPart, material


PALETTE = {
    "Bark": ("3C4031", 0.94, 0.0, 0.0),
    "Canopy shadow": ("29483B", 0.93, 0.0, 0.0),
    "Canopy leaf": ("477256", 0.90, 0.0, 0.0),
    "Young leaves": ("648050", 0.82, 0.0, 0.0),
    "Vine stem": ("48593A", 0.93, 0.0, 0.0),
    "Frame enamel": ("51655F", 0.77, 0.36, 0.0),
    "Frame mount": ("364842", 0.86, 0.28, 0.0),
    "Weathered glazing": ("4D7269", 0.53, 0.16, 0.0),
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
    structure = [(-3.1, 0, 0), (-3.1, 0, 3.75), (-2.43, 0, 4.69),
                 (0, 0, 5.8), (2.43, 0, 4.69), (3.1, 0, 3.75), (3.1, 0, 0)]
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


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    materials = {name: material(name, *params) for name, params in PALETTE.items()}
    for part, location in (
        (make_tree(), (-6.8, 0, 0)),
        (make_vine(), (-3.6, -0.45, 3.75)),
        (make_greenhouse_bay(), (1.0, 0, 0)),
    ):
        part.create(materials).location = location

    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                view = area.spaces.active
                view.region_3d.view_location = (-2.35, 0, 2.65)
                view.region_3d.view_rotation = Vector((-3, 8, -3)).to_track_quat("-Z", "Y")
                view.region_3d.view_distance = 17
                view.shading.color_type = "MATERIAL"

    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE / "verdant-scenery.blend"), compress=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUTPUT / "verdant-scenery.glb"), export_format="GLB", export_yup=True,
        export_animations=False,
    )


if __name__ == "__main__":
    build()
