"""Build local Unit-K VFX prototypes. Blender 4.3+; output beside this file."""
from math import cos, sin, pi
from pathlib import Path

import bpy
from mathutils import Vector


OUT = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start = 0
scene.frame_end = 9

def material(name, color, energy):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = 0.4
    shader.inputs["Emission Color"].default_value = (*color, 1)
    shader.inputs["Emission Strength"].default_value = energy
    return mat

teal = material("Deep petrol", (0.01, 0.23, 0.29), 0.35)
cyan = material("Unit-K cyan", (0.015, 0.72, 0.90), 1.3)
ice = material("White cyan", (0.65, 0.97, 1.0), 2.0)

def collection(name):
    coll = bpy.data.collections.new(name)
    scene.collection.children.link(coll)
    root = bpy.data.objects.new(name, None)
    coll.objects.link(root)
    return coll, root

def mesh(coll, root, name, vertices, faces, mat):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    ob = bpy.data.objects.new(name, data)
    coll.objects.link(ob)
    ob.parent = root
    ob.data.materials.append(mat)
    return ob

def ring_points(half_x, half_z, y):
    return [(x * half_x, y, z * half_z) for x, z in
            [(-.75,-1),(.75,-1),(1,-.75),(1,.75),(.75,1),(-.75,1),(-1,.75),(-1,-.75)]]

def rim(coll, root, name, outer, inner, y, mat):
    verts = ring_points(*outer, y) + ring_points(*inner, y)
    faces = [(i, (i+1)%8, 8+(i+1)%8, 8+i) for i in range(8)]
    return mesh(coll, root, name, verts, faces, mat)

def beam(coll, root, name, section, mat):
    verts = [p for x, z, y in section for p in ring_points(x,z,y)]
    faces = [tuple(reversed(range(8))), tuple(range(len(verts)-8,len(verts)))]
    for a in range(0, len(verts)-8, 8):
        faces += [(a+i,a+(i+1)%8,a+8+(i+1)%8,a+8+i) for i in range(8)]
    return mesh(coll, root, name, verts, faces, mat)

def shard(coll, root, name, x, y, z, mat):
    size = .016
    verts = [(x-size,y,z),(x+size,y,z),(x,y,z+size),
             (x*1.5,y-.11,z*1.45),(x,y+.04,z-size)]
    faces = [(0,1,2),(0,2,3),(1,3,2),(0,4,1),(0,3,4),(1,4,3)]
    return mesh(coll, root, name, verts, faces, mat)

def scale_clip(obj, name, keys):
    for frame,value in keys:
        obj.scale = value
        obj.keyframe_insert(data_path="scale", frame=frame-1)
    action = obj.animation_data.action
    action.name = name
    for curve in action.fcurves:
        for key in curve.keyframe_points:
            key.interpolation = "LINEAR"

def export(coll, filename):
    bpy.ops.object.select_all(action="DESELECT")
    for ob in coll.objects:
        ob.hide_set(False)
        ob.select_set(True)
    scene.frame_set(0)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / filename), export_format="GLB", use_selection=True,
        export_animations=True, export_animation_mode="ACTIONS", export_force_sampling=False,
        export_yup=True, export_apply=True, export_cameras=False, export_lights=False,
        export_frame_range=False, export_anim_slide_to_zero=True,
    )

# Blender -Y is GLB +Z. Put root origin on the cannon exit, with muzzle opening in XY of GLB.
flash, flash_root = collection("UnitK_MuzzleVFX")
rim(flash,flash_root,"Beveled rectangular halo",(.126,.097),(.093,.065),-.035,cyan)
rim(flash,flash_root,"Ray rim",(.159,.123),(.148,.111),-.11,teal)
beam(flash,flash_root,"Core pulse",[(.074,.051,-.01),(.063,.048,-.15),(.007,.006,-.37)],ice)
for i,(x,z) in enumerate([(.10,.10),(-.10,.10),(.12,-.07),(-.12,-.07),(.17,.018),(-.15,.023)]):
    shard(flash,flash_root,f"Plasma shard {i+1}",x,-.18-0.025*(i%3),z,cyan if i%2 else ice)
scale_clip(flash_root,"MuzzleBurst",[(1,(.66,.43,.66)),(2,(1,1,1)),(5,(.52,.91,.52)),(7,(0,0,0))])

# Foot pivot. Direction of motion GLB +Z; ribbons trail GLB -Z (Blender +Y).
dash, dash_root=collection("UnitK_DashVFX")
def streak(name,x,z,half,length,mat):
    pts=[(x,-.04,z),(x+half,.22,z+.028),(x+half*.53,length*.59,z+.016),
         (x-.10*x,length,z+.038),(x-half*.63,length*.56,z-.014),(x-half,.16,z)]
    verts=pts+[(vx,vy,vz-.018) for vx,vy,vz in pts]
    faces=[tuple(range(6)),tuple(reversed(range(6,12)))]
    faces.extend((i,(i+1)%6,6+(i+1)%6,6+i) for i in range(6))
    mesh(dash,dash_root,name,verts,faces,mat)

for i,args in enumerate([
    (-.27,.09,.092,1.40,teal),(.26,.095,.096,1.55,teal),
    (-.30,.15,.039,1.26,cyan),(.29,.168,.046,1.39,cyan),
    (-.23,.22,.023,1.04,ice),(.22,.23,.023,1.15,ice),
    (-.33,.34,.017,.80,cyan),(.33,.34,.019,.99,cyan),
]):
    streak(f"Wake ribbon {i+1}",*args)
scale_clip(dash_root,"DashWake",[(1,(.65,.28,.65)),(3,(1,1,1)),(6,(.86,1.10,.62)),(10,(0,1.14,0))])

scene.frame_set(1)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "Unit-K-VFX-draft.blend"))
export(flash, "Unit-K-MuzzleBurst.glb")
export(dash, "Unit-K-DashWake.glb")

# Render each flash/trail separately, since they operate at different scales.
# Preview-only lighting and cameras are intentionally excluded from the source asset and GLBs.
def preview(coll, frame, point, distance, name):
    for item in (flash,dash):
        item.hide_render = item != coll
    scene.frame_set(frame-1)
    camera_data = bpy.data.cameras.new("Preview lens")
    camera = bpy.data.objects.new("Preview camera", camera_data)
    scene.collection.objects.link(camera)
    camera.location = Vector(point) + Vector((1.12,-1.38,.83))*distance
    camera.rotation_euler = (Vector(point)-camera.location).to_track_quat("-Z","Y").to_euler()
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = distance*1.8
    scene.camera = camera
    scene.render.engine = "BLENDER_WORKBENCH"
    settings = scene.display.shading
    settings.light = "STUDIO"
    settings.color_type = "MATERIAL"
    settings.show_shadows = False
    settings.show_cavity = True
    settings.background_type = "WORLD"
    scene.world = bpy.data.worlds.new("Preview backdrop")
    scene.world.color = (.018,.035,.055)
    scene.render.resolution_x = 768
    scene.render.resolution_y = 576
    scene.render.resolution_percentage = 100
    scene.render.filepath = str(OUT / name)
    scene.render.image_settings.file_format = "PNG"
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(camera, do_unlink=True)

preview(flash,2,(0,-.18,0),.42,"muzzle-preview.png")
preview(dash,3,(0,.63,.14),1.06,"dash-preview.png")
