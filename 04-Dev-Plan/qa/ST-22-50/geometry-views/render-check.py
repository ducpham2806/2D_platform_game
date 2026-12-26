import bpy, json, sys
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
assert len(args)==3, 'Usage: blender -b --python render-check.py -- REPO CANDIDATE_GLB OUTPUT'
REPO,CANDIDATE,OUT=[Path(v).resolve() for v in args]
assert OUT!=REPO and REPO not in OUT.parents, 'Output must be outside repo'
OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.fps=60
bpy.ops.import_scene.gltf(filepath=str(CANDIDATE))
rig=bpy.data.objects['Unit-K Rig']
print('ACTIONS',[(a.name,a.frame_range[:]) for a in bpy.data.actions])
action=next(a for a in bpy.data.actions if a.name=='Shoot' or a.name.endswith('_Shoot') or a.name.startswith('Shoot'))
rig.animation_data_create();rig.animation_data.action=action
for track in rig.animation_data.nla_tracks:track.mute=True
for ob in list(s.objects):
 if ob.type=='MESH' and ob.name!='Unit-K Skin' and ob.parent is None:bpy.data.objects.remove(ob,do_unlink=True)
s.frame_set(10,subframe=.8)
camera_data=bpy.data.cameras.new('Review camera');camera=bpy.data.objects.new('Review camera',camera_data);s.collection.objects.link(camera);s.camera=camera;camera_data.type='ORTHO';camera_data.ortho_scale=2.4
s.render.engine='BLENDER_WORKBENCH';s.display.shading.light='STUDIO';s.display.shading.studio_light='paint.sl';s.display.shading.color_type='MATERIAL';s.display.shading.show_shadows=True;s.display.shading.show_cavity=True;s.display.shading.cavity_type='BOTH';s.display.shading.show_specular_highlight=True;s.world=bpy.data.worlds.new('Study background');s.world.color=(.03,.04,.055);s.display.shading.background_type='WORLD';s.view_settings.view_transform='Standard';s.render.resolution_x=720;s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.display.render_aa='16'
for name,loc in [('aim-front',(0,-4,1.0)),('aim-right',(-4,-.0,1.0)),('aim-rear',(-1.4,4,1.2)),('aim-threequarter',(-3,-4,2.1))]:
 target=Vector((0,-.18,.93));camera.location=loc;camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=str(OUT/(name+'.png'));bpy.ops.render.render(write_still=True)
print('SOCKET',list(bpy.data.objects['Muzzle'].matrix_world.translation))
