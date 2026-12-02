"""Render the authored maintenance family without modifying the source blend.

Run from repository root:
  blender --background 05-Assets/prototype-3d/verdant-scenery.blend \
    --python 04-Dev-Plan/qa/ST-22-32/render-maintenance.py
"""
from math import radians
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[3]
OUTPUT = ROOT / '04-Dev-Plan/qa/ST-22-32/maintenance-modules.png'
scene = bpy.context.scene
parts = {name: bpy.data.objects[name] for name in ('CableTray', 'JunctionCabinet', 'ServiceSupport')}
for obj in list(bpy.data.objects):
    obj.hide_render = True


def instance(name, location):
    source = parts[name]
    obj = source.copy()
    obj.data = source.data
    scene.collection.objects.link(obj)
    obj.hide_render = False
    obj.location = location
    return obj


instance('CableTray', (-1.8, 0, .72))
for x in (-2.65, -.95):
    instance('ServiceSupport', (x, 0, 0))
instance('JunctionCabinet', (.65, 0, 0))
instance('ServiceSupport', (2.6, 0, 0))

mat = bpy.data.materials.new('QA neutral ground')
mat.diffuse_color = (.052, .075, .072, 1)
mat.use_nodes = True
mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = mat.diffuse_color
mat.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .92
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -.006))
bpy.context.object.data.materials.append(mat)

world = bpy.data.worlds.new('QA studio')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (.12, .16, .15, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = .65
scene.world = world


def area(name, at, power, size):
    light = bpy.data.lights.new(name, 'AREA')
    light.energy = power
    light.shape = 'DISK'
    light.size = size
    obj = bpy.data.objects.new(name, light)
    scene.collection.objects.link(obj)
    obj.location = at
    obj.rotation_euler = (Vector((0, 0, .4)) - obj.location).to_track_quat('-Z', 'Y').to_euler()


area('QA key', (-3, -4, 7), 1100, 5)
area('QA soft fill', (3, 2, 5), 900, 4)
camera = bpy.data.cameras.new('QA family camera')
view = bpy.data.objects.new('QA family camera', camera)
scene.collection.objects.link(view)
view.location = (5.3, -9.8, 6.6)
view.rotation_euler = (Vector((-.15, 0, .65)) - view.location).to_track_quat('-Z', 'Y').to_euler()
camera.type = 'ORTHO'
camera.ortho_scale = 7.7
scene.camera = view
scene.render.engine = 'CYCLES'
scene.cycles.samples = 64
scene.cycles.use_denoising = False  # System Blender has no OpenImageDenoise support.
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.film_transparent = False
scene.view_settings.view_transform = 'AgX'
scene.render.filepath = str(OUTPUT)
bpy.ops.render.render(write_still=True)
