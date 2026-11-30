"""Author the Verdant greenhouse deck for Cyber Vanguard in Blender 4.5 LTS."""

from pathlib import Path
import sys

import bpy
from mathutils import Vector

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[1] / "game/public/assets/prototype3d"
sys.path.insert(0, str(SOURCE))
from build_thorna import material

PALETTE = {
    "Frame": ("23352F", 0.84, 0.28, 0.0),
    "Rib": ("495C45", 0.79, 0.22, 0.0),
    "Floor glaze": ("344944", 0.93, 0.06, 0.0),
    "Oxidation": ("405649", 0.94, 0.09, 0.0),
    "Landing ceramic": ("577D68", 0.82, 0.15, 0.0),
    "Landing inlay": ("8CC4AA", 0.62, 0.14, 0.20),
}


def outline(x, y, cut):
    """Counterclockwise outline of a nominal square with clipped corners."""
    return [
        (-x + cut, -y), (x - cut, -y), (x, -y + cut), (x, y - cut),
        (x - cut, y), (-x + cut, y), (-x, y - cut), (-x, -y + cut),
    ]


class Module:
    def __init__(self, name):
        self.name = name
        self.vertices = []
        self.faces = []
        self.face_materials = []

    def face(self, indices, surface):
        self.faces.append(tuple(indices))
        self.face_materials.append(surface)

    def prism(self, rings, surfaces, bottom, top, offset=(0, 0)):
        start = len(self.vertices)
        for x, y, cut, z in rings:
            self.vertices.extend((u + offset[0], v + offset[1], z) for u, v in outline(x, y, cut))
        self.face(reversed(range(start, start + 8)), bottom)
        for level, material_name in enumerate(surfaces):
            low = start + level * 8
            for i in range(8):
                j = (i + 1) % 8
                surface = material_name if isinstance(material_name, str) else material_name[i]
                self.face((low + i, low + j, low + 8 + j, low + 8 + i), surface)
        last = start + (len(rings) - 1) * 8
        self.face(range(last, last + 8), top)

    def create(self, materials, location):
        mesh = bpy.data.meshes.new(f"Verdant {self.name}")
        mesh.from_pydata(self.vertices, [], self.faces)
        if mesh.validate():
            raise RuntimeError(f"Invalid mesh: {self.name}")
        slots = {name: i for i, name in enumerate(dict.fromkeys(self.face_materials))}
        for name in slots:
            mesh.materials.append(materials[name])
        for face, surface in zip(mesh.polygons, self.face_materials):
            face.material_index = slots[surface]
        mesh.update()
        obj = bpy.data.objects.new(self.name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.location = location


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    materials = {name: material(name, *params) for name, params in PALETTE.items()}

    floor = Module("Floor")
    # The final two rings are coplanar: the patina is an inlay inside the matte tile face.
    floor.prism(
        [(0.48, 0.48, 0.06, -0.17), (0.50, 0.50, 0.06, -0.055),
         (0.485, 0.485, 0.055, 0), (0.435, 0.435, 0.07, 0)],
        ["Frame", "Rib", ("Oxidation", "Oxidation", "Floor glaze", "Floor glaze",
                           "Oxidation", "Oxidation", "Floor glaze", "Floor glaze")],
        "Frame", "Floor glaze",
    )
    floor.create(materials, (-1.8, 0, 0))

    platform = Module("Platform")
    platform.prism(
        [(0.34, 0.34, 0.055, -0.62), (0.44, 0.44, 0.075, -0.47),
         (0.42, 0.42, 0.08, -0.33), (0.50, 0.50, 0.07, -0.18),
         (0.50, 0.50, 0.07, -0.055), (0.46, 0.46, 0.06, 0), (0.40, 0.40, 0.055, 0)],
        ["Frame", "Rib", "Frame", "Rib", "Frame", "Landing inlay"], "Frame", "Landing ceramic",
    )
    platform.create(materials, (-0.6, 0, 0))

    edge = Module("Edge")
    edge.prism(
        [(0.49, 0.49, 0.08, -0.09), (0.50, 0.50, 0.08, -0.05), (0.46, 0.46, 0.09, -0.025)],
        ["Frame", "Rib"], "Frame", "Oxidation",
    )
    edge.create(materials, (0.6, 0, 0))

    wall = Module("Wall")
    wall.prism(
        [(0.50, 0.50, 0.08, 0), (0.44, 0.48, 0.10, 0.55), (0.43, 0.49, 0.12, 0.77),
         (0.36, 0.48, 0.11, 0.86)],
        ["Frame", "Rib", "Frame"], "Frame", "Oxidation",
    )
    for x, y in ((-0.24, -0.25), (0.22, 0.22)):
        wall.prism(
            [(0.13, 0.16, 0.045, 0.80), (0.152, 0.175, 0.06, 0.92), (0.095, 0.145, 0.05, 1)],
            ["Rib", "Oxidation"], "Frame", "Rib", (x, y),
        )
    wall.create(materials, (1.8, 0, 0))

    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                view = area.spaces.active
                view.region_3d.view_location = (0, 0, 0)
                view.region_3d.view_rotation = Vector((-2, 5, -4)).to_track_quat("-Z", "Y")
                view.region_3d.view_distance = 6.7
                view.shading.color_type = "MATERIAL"

    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE / "verdant-kit.blend"), compress=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUTPUT / "verdant-kit.glb"), export_format="GLB", export_yup=True,
        export_animations=False,
    )


if __name__ == "__main__":
    build()
