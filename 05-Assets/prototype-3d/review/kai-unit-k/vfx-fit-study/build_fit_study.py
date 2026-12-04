"""Recovered Unit-K rig / local VFX fit study. Review only, never runtime replacement.

blender --background --python build_fit_study.py -- --repo /path/to/2D_platform_game --out /path/to/output
No external services. Source GLBs are read only. GLB clips keep their source names/times.
"""
import argparse
import hashlib
import json
import math
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

parser = argparse.ArgumentParser()
parser.add_argument('--repo', type=Path, required=True, help='Path to the existing 2D_platform_game repository')
parser.add_argument('--out', type=Path, default=Path(__file__).resolve().parent)
parser.add_argument('--no-frames', action='store_true')
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
OUT = args.out.resolve()
OUT.mkdir(parents=True, exist_ok=True)
BASE = args.repo.resolve() / '05-Assets/prototype-3d/review/kai-unit-k'
sources = {'rig': BASE / 'rig-v1/Unit-K-Rig.glb',
           'muzzle': BASE / 'ohmygame-inputs/vfx/Unit-K-MuzzleBurst.glb',
           'dash': BASE / 'ohmygame-inputs/vfx/Unit-K-DashWake.glb'}

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def glb_summary(path):
    raw = path.read_bytes()
    assert raw[:4] == b'glTF' and struct.unpack_from('<I', raw, 4)[0] == 2
    data = json.loads(raw[20:20 + struct.unpack_from('<I', raw, 12)[0]])
    clips = []
    for animation in data.get('animations', []):
        access = [data['accessors'][s['input']] for s in animation['samplers']]
        clips.append({'name': animation.get('name'), 'start': min(a['min'][0] for a in access),
                      'end': max(a['max'][0] for a in access), 'channels': len(animation['channels'])})
    triangles = sum(data['accessors'][p['indices']]['count'] // 3 for m in data.get('meshes', [])
                    for p in m['primitives'] if p.get('mode', 4) == 4 and 'indices' in p)
    return {'sha256': digest(path), 'bytes': len(raw), 'clips': clips, 'triangles': triangles,
            'skins': len(data.get('skins', [])), 'nodes': len(data.get('nodes', []))}

source_audit = {key: {'path': path.relative_to(args.repo.resolve()).as_posix(), **glb_summary(path)}
                for key, path in sources.items()}
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start, scene.frame_end = 0, 59
for path in sources.values():
    bpy.ops.import_scene.gltf(filepath=str(path))
rig = bpy.data.objects['Unit-K Rig']
body = bpy.data.objects['Unit-K Skin']
root = bpy.data.objects['Unit-K']
socket = bpy.data.objects['Muzzle']
flash = bpy.data.objects['UnitK_MuzzleVFX']
dash = bpy.data.objects['UnitK_DashVFX']
# glTF importer creates a display helper for bones; it is not a source mesh.
for ob in list(scene.objects):
    if ob.type == 'MESH' and ob != body and ob.parent is None:
        bpy.data.objects.remove(ob, do_unlink=True)
scene.frame_set(0)
bpy.context.view_layer.update()

def vec(value):
    return [round(float(v), 9) for v in value]

def matrix(value):
    return [vec(row) for row in value]

def world_vertices(objects):
    graph = bpy.context.evaluated_depsgraph_get()
    points = []
    for ob in objects:
        if ob.type != 'MESH':
            continue
        evaluated = ob.evaluated_get(graph)
        mesh = evaluated.to_mesh()
        points.extend(evaluated.matrix_world @ v.co for v in mesh.vertices)
        evaluated.to_mesh_clear()
    return points

def bounds(points):
    return {'min': [min(p[i] for p in points) for i in range(3)],
            'max': [max(p[i] for p in points) for i in range(3)]}

def children(ob):
    return [ob, *ob.children_recursive]

body_points = world_vertices([body])
body_bounds = bounds(body_points)
height = body_bounds['max'][2] - body_bounds['min'][2]
socket_inverse = socket.matrix_world.inverted()
evaluated = body.evaluated_get(bpy.context.evaluated_depsgraph_get())
mesh = evaluated.to_mesh()
rim = set()
for polygon in mesh.polygons:
    if body.data.materials[polygon.material_index].name != 'Recess | carbon':
        continue
    for index in polygon.vertices:
        p = socket_inverse @ (evaluated.matrix_world @ mesh.vertices[index].co)
        if abs(p.z) < 0.00001 and p.xy.length < 0.15:
            rim.add(tuple(round(float(c), 7) for c in p))
evaluated.to_mesh_clear()
assert len(rim) == 8, f'Expected octagonal aperture rim, got {len(rim)}'
# Principal axis of the real carbon aperture: symmetric 2D covariance.
rim = [Vector(p) for p in sorted(rim)]
cxx = sum(p.x * p.x for p in rim)
cyy = sum(p.y * p.y for p in rim)
cxy = sum(p.x * p.y for p in rim)
roll = 0.5 * math.atan2(2 * cxy, cxx - cyy)
major = Vector((math.cos(roll), math.sin(roll), 0))
minor = Vector((-math.sin(roll), math.cos(roll), 0))
half_width = max(abs(p.dot(major)) for p in rim)
half_height = max(abs(p.dot(minor)) for p in rim)
# Original halo inner half extents are .093 and .065 m. Keep 5% inset.
flash_scale = min(half_width / .093, half_height / .065) * .95
mount = bpy.data.objects.new('Fit_MuzzleMount', None)
scene.collection.objects.link(mount)
mount.parent = socket
mount.location = (0, 0, .002)
mount.rotation_euler = (Matrix.Rotation(roll, 4, 'Z') @ Matrix.Rotation(-math.pi / 2, 4, 'X')).to_euler()
mount.scale = (flash_scale,) * 3
flash.parent = mount
flash.matrix_parent_inverse = Matrix.Identity(4)
flash.location = (0, 0, 0)
flash.rotation_euler = (0, 0, 0)

feet_points = [p for p in body_points if p.z < body_bounds['min'][2] + height * .12]
foot_bounds = bounds(feet_points)
foot_width = foot_bounds['max'][0] - foot_bounds['min'][0]
feet = bpy.data.objects.new('Fit_DashFeet', None)
scene.collection.objects.link(feet)
feet.parent = root
feet.location = ((foot_bounds['min'][0] + foot_bounds['max'][0]) / 2, 0, body_bounds['min'][2] + .002)
feet.scale = (foot_width / .712, height / 1.8, height / 1.8)
dash.parent = feet
dash.matrix_parent_inverse = Matrix.Identity(4)
dash.location = (0, 0, 0)
dash.rotation_euler = (0, 0, 0)
bpy.context.view_layer.update()

animation_names = {}
for ob, expected in [(rig, 'Pose_Check'), (flash, 'MuzzleBurst'), (dash, 'DashWake')]:
    ad = ob.animation_data
    available = [ad.action] if ad and ad.action else []
    if ad:
        available += [strip.action for track in ad.nla_tracks for strip in track.strips]
    assert available, f'No imported source action on {ob.name}'
    action = next((a for a in available if a.name.startswith(expected)), available[0])
    if ad:
        for track in list(ad.nla_tracks):
            ad.nla_tracks.remove(track)
    ad.action = action
    action.name = expected
    action.use_fake_user = True
    animation_names[ob.name] = action.name

samples = []
for frame in range(46):
    scene.frame_set(frame)
    bpy.context.view_layer.update()
    muzzle = socket.matrix_world.translation
    elbow = rig.matrix_world @ rig.pose.bones['Forearm.R'].head
    cannon_axis = (muzzle - elbow).normalized()
    effect_axis = (mount.matrix_world.to_3x3() @ Vector((0, -1, 0))).normalized()
    anchor = mount.matrix_world.translation
    samples.append({'frame': frame, 'time': frame / 30, 'socket_blender': vec(muzzle),
                    'effect_anchor_blender': vec(anchor), 'forward_alignment': cannon_axis.dot(effect_axis),
                    'socket_clearance_m': (anchor - muzzle).dot(cannon_axis),
                    'lateral_error_m': ((anchor - muzzle) - cannon_axis * .002).length,
                    'flash_scale': vec(flash.scale), 'dash_scale': vec(dash.scale)})
assert min(s['forward_alignment'] for s in samples) > .99999
assert max(s['lateral_error_m'] for s in samples) < .00001
scene.frame_set(1)
flash_points = world_vertices(flash.children_recursive)
flash_axial = [(p - socket.matrix_world.translation).dot((mount.matrix_world.to_3x3() @ Vector((0, -1, 0))).normalized()) for p in flash_points]
scene.frame_set(2)
dash_points = world_vertices(dash.children_recursive)
dash_bounds = bounds(dash_points)
assert min(p.z for p in dash_points) > body_bounds['min'][2]
# Default forward is Blender -Y (glTF +Z), so positive Y is the trailing side.
assert sum(p.y > .01 for p in dash_points) / len(dash_points) > .8

asset_objects = children(root)
bpy.ops.object.select_all(action='DESELECT')
for ob in asset_objects:
    ob.select_set(True)
scene.frame_set(0)
export_path = OUT / 'Unit-K-VFX-fit-study.glb'
bpy.ops.export_scene.gltf(filepath=str(export_path), export_format='GLB', use_selection=True,
                         export_animations=True, export_animation_mode='ACTIONS',
                         export_force_sampling=False, export_yup=True, export_apply=False,
                         export_cameras=False, export_lights=False, export_frame_range=False,
                         export_anim_slide_to_zero=True)
output_glb = glb_summary(export_path)
assert {a['name'] for a in output_glb['clips']} == {'Pose_Check', 'MuzzleBurst', 'DashWake'}, output_glb

audit = {'status': 'PASS_DRAFT_FIT_CHECKS', 'purpose': 'Recovered model fit study; not a Tripo result or runtime-ready character',
         'tool': bpy.app.version_string, 'fps': 30, 'sources': source_audit,
         'coordinate_system': {'blender': 'Z up, -Y character forward', 'glTF': 'Y up, +Z character forward'},
         'body_bounds_blender': body_bounds, 'height_m': height, 'feet_bounds_blender': foot_bounds,
         'socket': {'name': socket.name, 'parent_object': rig.name, 'parent_type': socket.parent_type,
                    'parent_bone': socket.parent_bone, 'chain': ['Unit-K', 'Unit-K Rig', 'Pelvis', 'Spine', 'Arm.R', 'Forearm.R', 'Muzzle'],
                    'aperture_plane_local_blender': 'z=0; local +Z is cannon direction. Equivalent glTF local +Y.',
                    'rim_vertices_local_blender': [vec(p) for p in rim], 'half_width_m': half_width, 'half_height_m': half_height},
         'muzzle_fit': {'wrapper': mount.name, 'rotation_blender_radians': vec(mount.rotation_euler),
                        'roll_radians': roll, 'uniform_scale': flash_scale, 'forward_offset_m': .002,
                        'axis_mapping': 'VFX glTF +Z -> socket glTF +Y; Blender VFX -Y -> socket +Z, plus aperture roll',
                        'effect_projection_from_rim_at_peak_m': {'min': min(flash_axial), 'max': max(flash_axial)},
                        'source_scale_animation_preserved': True},
         'dash_fit': {'wrapper': feet.name, 'location_blender': vec(feet.location), 'scale': vec(feet.scale),
                      'peak_bounds_blender': dash_bounds, 'trails': 'Blender +Y / glTF -Z', 'anchored_at': 'center foot width at original rig origin depth'},
         'pose_check_samples': samples, 'combined_glb': output_glb,
         'limitations': ['Existing recovered rig and local Blender VFX only', 'No new character Shoot or Dash pose',
                        'No in-game integration or new runtime approval', 'GLB independent clips require explicit mixer selection; not a combined gameplay state machine',
                        'Blender fit previews use scheduled copies of source VFX only; original exported clip extents retained']}

# Preview scene: all staging objects are excluded from the exported review GLB.
def mat(name, color):
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1)
    return material

ground_mat = mat('Study floor', (.032, .046, .063))
line_mat = mat('Study ring', (.07, .16, .18))
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -.009))
bpy.context.object.name = 'Preview_Ground'
bpy.context.object.data.materials.append(ground_mat)
bpy.ops.mesh.primitive_torus_add(major_radius=1.16, minor_radius=.009, major_segments=64, minor_segments=6, location=(0, 0, -.005))
bpy.context.object.name = 'Preview_ScaleRing'
bpy.context.object.data.materials.append(line_mat)
camera_data = bpy.data.cameras.new('Review camera')
camera = bpy.data.objects.new('Review camera', camera_data)
scene.collection.objects.link(camera)
camera_data.type = 'ORTHO'
scene.camera = camera
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.light = 'STUDIO'
scene.display.shading.studio_light = 'paint.sl'
scene.display.shading.color_type = 'MATERIAL'
scene.display.shading.show_shadows = True
scene.display.shading.show_cavity = True
scene.display.shading.cavity_type = 'BOTH'
scene.display.shading.curvature_ridge_factor = 1.25
scene.display.shading.curvature_valley_factor = 1.0
scene.display.shading.show_specular_highlight = True
scene.display.shading.background_type = 'WORLD'
scene.world = bpy.data.worlds.new('Study background')
scene.world.color = (.025, .035, .05)
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_x, scene.render.resolution_y = 960, 720
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.film_transparent = False
scene.render.image_settings.color_mode = 'RGB'
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.render_aa = '16'

text_mat = mat('Study label', (.58, .76, .79))
label_data = bpy.data.curves.new('Draft label', 'FONT')
label_data.body = 'DRAFT FIT STUDY  /  RECOVERED UNIT-K RIG'
label_data.size = .048
label_data.extrude = 0
label = bpy.data.objects.new('Preview_Label', label_data)
scene.collection.objects.link(label)
label.data.materials.append(text_mat)
label.parent = camera

def set_camera(location, target, ortho):
    camera.location = location
    camera.rotation_euler = (Vector(target) - camera.location).to_track_quat('-Z', 'Y').to_euler()
    camera_data.ortho_scale = ortho
    label.location = (-ortho * .47, ortho * .75 * .455, -1)
    label_data.size = ortho * .014

def render(name, frame, location, target, ortho):
    scene.frame_set(frame)
    set_camera(location, target, ortho)
    scene.render.filepath = str(OUT / name)
    bpy.ops.render.render(write_still=True)

render('draft-fit-fullbody.png', 1, (-3.6, -5.4, 3.3), (0, .22, .86), 2.9)
scene.frame_set(1)
focus = socket.matrix_world.translation.copy()
direction = (mount.matrix_world.to_3x3() @ Vector((0, -1, 0))).normalized()
target = focus + direction * .08
render('draft-fit-muzzle-closeup.png', 1, target + Vector((-1.15, -1.5, -.15)), target, .93)
render('draft-fit-dash-side.png', 2, (-4.5, -.9, 2.3), (0, .5, .66), 3.15)

# Render a quiet two-second study: imported Pose_Check and brief source effects.
# All animation copies are visibly named as preview schedules, not exported clips.
for ob, starts in [(flash, [7, 25, 43]), (dash, [15, 39])]:
    source_action = ob.animation_data.action
    scheduled = source_action.copy()
    scheduled.name = 'PreviewSchedule_' + source_action.name
    for curve in scheduled.fcurves:
        curve.keyframe_points.clear()
        original = next(fc for fc in source_action.fcurves if fc.data_path == curve.data_path and fc.array_index == curve.array_index)
        keys = [(float(k.co.x), float(k.co.y)) for k in original.keyframe_points]
        for frame, value in [(0, 0), *[(t + start, value) for start in starts for t, value in keys], (59, 0)]:
            key = curve.keyframe_points.insert(frame, value)
            key.interpolation = 'LINEAR'
        for start in starts:
            key = curve.keyframe_points.insert(start - 1, 0)
            key.interpolation = 'LINEAR'
    ob.animation_data.action = scheduled
set_camera((-3.6, -5.4, 3.3), (0, .22, .86), 2.9)
scene.frame_set(8)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'Unit-K-VFX-fit-study.blend'))
if not args.no_frames:
    frame_dir = OUT / 'frames'
    frame_dir.mkdir(exist_ok=True)
    scene.render.resolution_x, scene.render.resolution_y = 640, 480
    for frame in range(60):
        scene.frame_set(frame)
        scene.render.filepath = str(frame_dir / f'draft-fit-{frame:03}.png')
        bpy.ops.render.render(write_still=True)
audit['source_hashes_unchanged'] = all(digest(path) == source_audit[key]['sha256'] for key, path in sources.items())
assert audit['source_hashes_unchanged']
(OUT / 'fit-audit.json').write_text(json.dumps(audit, indent=2) + '\n')
print('FIT_STUDY_COMPLETE', json.dumps({'output': str(OUT), 'glb': output_glb, 'audit': audit['status']}))
