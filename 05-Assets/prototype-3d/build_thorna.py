"""Build Thorna for the Cyber Vanguard 2.5D demo with Blender 4.5 LTS.

Authoring space is +Z up, -Y forward, foot at the origin. The GLB
exporter converts this to +Y up and +Z forward. Named empty objects
keep the crown and vines poseable by the game state.
"""
from math import cos, pi, sin
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parents[1] / "game/public/assets/prototype3d"

# Bark carries the silhouette. Patinated panels and the exposed lens carry combat feedback.
PALETTE = {
    "ThornaBark": ("414936", 0.95, 0.02, 0.0),
    "ThornaRidges": ("827255", 0.84, 0.04, 0.0),
    "ThornaShell": ("64856a", 0.47, 0.31, 0.0),
    "ThornaLeaf": ("4d9068", 0.79, 0.02, 0.0),
    "ThornaBud": ("bd766e", 0.67, 0.07, 0.0),
    "ThornaBezel": ("8d9669", 0.43, 0.45, 0.0),
    "ThornaCore": ("e8fb8b", 0.33, 0.15, 1.45),
}


def srgb_to_linear(n):
    return n / 12.92 if n <= 0.04045 else ((n + 0.055) / 1.055) ** 2.4


def material(name, color, roughness, metallic, emission):
    rgb = tuple(srgb_to_linear(int(color[i : i + 2], 16) / 255) for i in (0, 2, 4))
    rgba = (*rgb, 1.0)
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = rgba
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = rgba
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Emission Color"].default_value = rgba
    shader.inputs["Emission Strength"].default_value = emission
    return mat


def pivot(name, point, parent=None):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.location = point
    obj.empty_display_type = "PLAIN_AXES"
    obj.empty_display_size = 0.15
    return obj


class ModelPart:
    """Pack rigid geometry by pivot and palette. Keep material slots reusable in the GLB."""

    def __init__(self, name, parent, origin=(0.0, 0.0, 0.0)):
        self.name = name
        self.parent = parent
        self.origin = Vector(origin)
        self.vertices = []
        self.faces = []
        self.face_materials = []

    def add(self, vertices, faces, mat):
        offset = len(self.vertices)
        self.vertices.extend(tuple(Vector(v) - self.origin) for v in vertices)
        self.faces.extend(tuple(offset + index for index in face) for face in faces)
        self.face_materials.extend(mat for _ in faces)

    def stem(self, points, radii, mat, sides=7, section=(1.0, 1.0), roll=0.0):
        """Closed taper with an independent section at each point along its axis."""
        path = list(map(Vector, points))
        verts = []
        for i, (center, radius) in enumerate(zip(path, radii)):
            forward = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
            # For the near-vertical trunk keep the same radial basis along all rings.
            reference = Vector((0, 0, 1)) if abs(forward.z) < 0.92 else Vector((0, 1, 0))
            right = forward.cross(reference).normalized()
            up = forward.cross(right)
            for j in range(sides):
                a = roll + 2.0 * pi * j / sides
                verts.append(
                    center + right * (radius * section[0] * cos(a))
                    + up * (radius * section[1] * sin(a))
                )
        faces = [tuple(reversed(range(sides)))]
        for ring in range(len(path) - 1):
            for j in range(sides):
                k = (j + 1) % sides
                base = ring * sides
                faces.append((base + j, base + k, base + sides + k, base + sides + j))
        end = (len(path) - 1) * sides
        faces.append(tuple(range(end, end + sides)))
        self.add(verts, faces, mat)

    def blade(self, start, tip, width, camber, mat, side=(1.0, 0.0, 0.0)):
        """A raised center vein and a shallow underside give the leaf a solid edge."""
        a, b = Vector(start), Vector(tip)
        length = b - a
        side = Vector(side)
        side = (side - side.project(length)).normalized()
        lift = side.cross(length).normalized()
        outline = [
            a,
            a + length * 0.32 + side * width * 0.72,
            a + length * 0.64 + side * width,
            b,
            a + length * 0.64 - side * width,
            a + length * 0.32 - side * width * 0.72,
        ]
        ridge = a + length * 0.50
        vertices = [*outline, ridge + lift * camber, ridge - lift * camber * 0.40]
        faces = [(i, (i + 1) % 6, 6) for i in range(6)]
        faces += [((i + 1) % 6, i, 7) for i in range(6)]
        self.add(vertices, faces, mat)

    def plate_front(self, outline, front_y, thickness, mat, bevel=0.83):
        """Chamfered front-facing shell on the bark, defined by its x/z outline."""
        x = sum(p[0] for p in outline) / len(outline)
        z = sum(p[1] for p in outline) / len(outline)
        vertices = []
        for depth, inset in ((front_y, bevel), (front_y + thickness * 0.38, 1.0),
                             (front_y + thickness, 0.96)):
            vertices += [(x + (u - x) * inset, depth, z + (v - z) * inset) for u, v in outline]
        n = len(outline)
        faces = [tuple(range(n)), tuple(reversed(range(2 * n, 3 * n)))]
        for band in range(2):
            offset = band * n
            for i in range(n):
                j = (i + 1) % n
                faces.append((offset + i, offset + n + i, offset + n + j, offset + j))
        self.add(vertices, faces, mat)

    def create(self, materials):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.vertices, [], self.faces)
        # Every stem/blade/plate is a closed component. Recalculate each component's outward normals.
        if mesh.validate(verbose=False):
            raise RuntimeError(f"Invalid authored geometry in {self.name}")
        slots = list(dict.fromkeys(self.face_materials))
        for name in slots:
            mesh.materials.append(materials[name])
        indices = {name: i for i, name in enumerate(slots)}
        for polygon, name in zip(mesh.polygons, self.face_materials):
            polygon.material_index = indices[name]
        edit = bmesh.new()
        edit.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(edit, faces=list(edit.faces))
        edit.to_mesh(mesh)
        edit.free()
        mesh.update()
        obj = bpy.data.objects.new(self.name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.parent = self.parent
        return obj


def trunk(root):
    body = ModelPart("Trunk roots and plated heart", root)
    bark, ridge, shell = "ThornaBark", "ThornaRidges", "ThornaShell"
    bezel, lens = "ThornaBezel", "ThornaCore"
    # The first two centers share x/y, placing the root cap flat at the foot origin.
    body.stem(
        [(0, 0, 0), (0, 0, 0.22), (-0.02, 0.03, 0.75), (0.02, 0.05, 1.35),
         (0.04, 0.04, 1.77), (0.02, 0.06, 2.03), (0.04, 0.06, 2.25)],
        (0.53, 0.65, 0.44, 0.58, 0.70, 0.49, 0.36),
        bark, sides=10, section=(1.0, 0.81), roll=pi / 10,
    )
    for i, (x, y) in enumerate(((-1.08, -0.23), (0.96, -0.42), (-0.50, -0.76),
                                (0.48, -0.82), (-0.81, 0.41), (0.86, 0.39))):
        width = 0.20 if i in (2, 3) else 0.24
        z = 0.30 if i % 2 else 0.38
        body.stem([(x * 0.27, y * 0.18, 0.68), (x * 0.56, y * 0.58, z),
                   (x * 0.84, y * 0.83, 0.16), (x, y, 0.055)],
                  (0.19, width, 0.12, 0.043), bark, section=(1.0, 0.76))
        body.blade((x * 0.28, y * 0.24 - 0.12, 0.64),
                   (x * 0.92, y * 0.86 - 0.04, 0.092), 0.11, 0.05, ridge,
                   side=(0.1, 1, 0))
    # Asymmetric bark seams from the roots to the shoulder; deliberate long, chunky facets.
    for i, (x, y) in enumerate(((-0.49, -0.25), (0.48, -0.30), (-0.43, 0.33), (0.51, 0.29))):
        mid = 1.22 + (0.08 if i % 2 else -0.05)
        body.blade((x * 0.58, y, 0.38), (x * 1.32, y * 0.62, 1.92),
                   0.13, 0.10, ridge, side=(1.0, 0.18 if i % 2 else -0.18, 0.0))
        body.stem([(x * 0.64, y * 1.15, 0.55), (x * 0.83, y * 1.34, mid),
                   (x * 1.25, y * 0.95, 1.77)], (0.056, 0.07, 0.025), bark, sides=5)
    # Mechanical carapace and heart. Nested chamfers read as hardware against the wood.
    body.plate_front([(-0.63, 1.58), (-0.38, 1.87), (0.42, 1.91), (0.68, 1.63),
                      (0.51, 1.27), (0.04, 1.05), (-0.43, 1.25)],
                     -0.49, 0.30, shell)
    body.stem([(0.01, -0.47, 1.54), (0.01, -0.61, 1.54), (0.01, -0.66, 1.54)],
              (0.37, 0.36, 0.29), bezel, sides=8, section=(0.92, 1.0), roll=pi / 8)
    body.stem([(0.01, -0.64, 1.54), (0.01, -0.71, 1.54), (0.01, -0.79, 1.54)],
              (0.24, 0.26, 0.13), lens, sides=8, section=(0.92, 1.0), roll=pi / 8)
    for side in (-1, 1):
        body.stem([(0.57 * side, -0.34, 1.88), (0.64 * side, -0.43, 1.72),
                   (0.54 * side, -0.55, 1.45), (0.33 * side, -0.59, 1.21)],
                  (0.094, 0.083, 0.071, 0.04), bezel, sides=5)
        body.stem([(0.40 * side, -0.43, 1.23), (0.31 * side, -0.43, 0.94),
                   (0.24 * side, -0.33, 0.71)], (0.032, 0.032, 0.021), lens, sides=5)
    # Recessed mask with a diagonal brow and two glints clearly distinct from the chest lamp.
    body.plate_front([(-0.54, 2.04), (-0.43, 2.28), (-0.18, 2.41), (0.42, 2.38),
                      (0.58, 2.16), (0.37, 1.89), (-0.29, 1.89)],
                     -0.52, 0.22, bark)
    for side in (-1, 1):
        def mirror(points):
            return [(side * x, z) for x, z in points]

        body.plate_front(mirror([(0.07, 2.11), (0.47, 2.27), (0.45, 2.38), (0.23, 2.37)]),
                         -0.57, 0.17, shell)
        body.plate_front(mirror([(0.10, 2.06), (0.42, 2.21), (0.44, 2.12), (0.21, 2.01)]),
                         -0.55, 0.07, lens, bevel=0.92)
    return body


def crown(attachment, origin):
    fan = ModelPart("Crown leaf fan and seed bud", attachment, origin)
    leaf, shell, bud, ridge = "ThornaLeaf", "ThornaShell", "ThornaBud", "ThornaRidges"
    fan.stem([(0, 0.05, 2.06), (0.04, 0.06, 2.42), (0.10, 0.07, 2.65)],
             (0.40, 0.34, 0.24), ridge, sides=8)
    fan.stem([(0.10, 0.07, 2.58), (0.12, 0.08, 2.80), (0.10, 0.07, 3.00)],
             (0.17, 0.28, 0.075), bud, sides=8, roll=pi / 8)
    leaves = [
        ((-0.96, 0.10, 2.76), 0.20, leaf), ((-0.68, 0.29, 3.10), 0.19, shell),
        ((-0.27, 0.36, 3.15), 0.15, leaf), ((0.30, 0.44, 3.12), 0.18, leaf),
        ((0.66, 0.31, 3.03), 0.17, shell), ((0.97, 0.02, 2.70), 0.20, leaf),
        ((-0.61, -0.35, 2.66), 0.14, leaf), ((0.61, -0.40, 2.65), 0.15, leaf),
        ((0.02, -0.43, 2.78), 0.13, bud),
    ]
    for i, (tip, width, mat) in enumerate(leaves):
        x, y, _ = tip
        fan.blade((x * 0.16, y * 0.20 + 0.04, 2.35 + 0.035 * (i % 3)), tip, width,
                  0.12, mat, side=(0.46, 0.87, 0.10))
    for i in range(5):
        a = i * 2 * pi / 5 + 0.3
        x, y = cos(a), sin(a)
        fan.blade((0.10 + x * 0.12, 0.07 + y * 0.12, 2.65),
                  (0.10 + x * 0.30, 0.07 + y * 0.30, 3.03),
                  0.088, 0.045, bud, side=(y, -x, 0))
    return fan


def vine(attachment, origin, side):
    arm = ModelPart("Coiled vine left" if side < 0 else "Coiled vine right", attachment, origin)
    x, y, z = origin
    offset = 0.08 if side > 0 else 0.0
    path = [(x, y, z), (0.79 * side, y - 0.12, 1.86 + offset),
            (0.90 * side, y - 0.23, 1.51 + offset), (0.87 * side, y - 0.48, 1.27 + offset),
            (0.83 * side, y - 0.78, 1.36 + offset), (0.70 * side, y - 0.93, 1.60 + offset),
            (0.65 * side, y - 0.89, 1.78 + offset)]
    arm.stem(path, (0.21, 0.18, 0.14, 0.12, 0.106, 0.073, 0.041), "ThornaBark")
    for i in (1, 2, 3, 4):
        x, y, z = path[i]
        width = 0.145 - 0.013 * i
        arm.blade((x, y + 0.09, z + 0.12),
                  (x + side * (0.18 if i < 3 else 0.10), y - 0.13, z - 0.03),
                  width, 0.068, "ThornaShell" if i == 1 else "ThornaLeaf", side=(0.2, 0.0, 1.0))
    for i in (2, 4):
        x, y, z = path[i]
        arm.stem([(x + side * 0.06, y, z), (x + side * 0.18, y + 0.01, z + 0.14)],
                 (0.059, 0.012), "ThornaRidges", sides=5)
    x, y, z = path[-1]
    arm.blade((x, y, z - 0.04), (x - side * 0.09, y - 0.08, z + 0.19),
              0.067, 0.048, "ThornaRidges", side=(0, 1, 0.18))
    return arm


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.context.scene.unit_settings.system = "METRIC"
    materials = {name: material(name, *swatch) for name, swatch in PALETTE.items()}
    root = pivot("Thorna", (0, 0, 0))
    root["Art"] = "Original Thorna Warden for Cyber Vanguard"
    trunk(root).create(materials)
    crown_origin = (0.0, 0.03, 2.13)
    crown(pivot("ThornaCrown", crown_origin, root), crown_origin).create(materials)
    for side, name in ((-1, "ThornaVineLeft"), (1, "ThornaVineRight")):
        origin = (0.53 * side, 0.03, 1.74)
        vine(pivot(name, origin, root), origin, side).create(materials)
    pivot("ThornaCoreFocus", (0.01, -0.78, 1.54), root)

    bpy.ops.object.select_all(action="DESELECT")
    root.select_set(True)
    bpy.context.view_layer.objects.active = root
    # Save a framed, three-quarter authoring view so the asset opens visibly in Blender.
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                view = area.spaces.active
                view.region_3d.view_location = (0, 0, 1.5)
                view.region_3d.view_rotation = Vector((-4, 7, -3)).to_track_quat("-Z", "Y")
                view.region_3d.view_distance = 5.7
                view.shading.color_type = "MATERIAL"

    bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE / "thorna.blend"), compress=True)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUTPUT / "thorna.glb"),
        export_format="GLB",
        export_yup=True,
        export_animations=False,
        export_extras=False,
    )


if __name__ == "__main__":
    build()
